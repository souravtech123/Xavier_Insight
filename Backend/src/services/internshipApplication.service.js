const crypto = require("node:crypto");
const { createHttpError } = require("../utils/errors");
const { normalizeSafeUrl } = require("../utils/normalize");
const {
  serializeInternshipApplicationRow,
} = require("../models/internshipApplication.model");

function createInternshipApplicationService(db, internshipService) {
  async function createInternshipApplication(payload) {
    if (!payload || typeof payload !== "object") {
      throw createHttpError(400, "Invalid application payload.");
    }

    const internshipIdOrSlug = payload.internshipId ?? payload.internshipSlug;
    const fullName = typeof payload.fullName === "string" ? payload.fullName.trim() : "";
    const email = typeof payload.email === "string" ? payload.email.trim() : "";
    const phone = typeof payload.phone === "string" ? payload.phone.trim() : "";
    const collegeId = typeof payload.collegeId === "string" ? payload.collegeId.trim() : "";
    const courseYear =
      typeof payload.courseYear === "string" ? payload.courseYear.trim() : "";
    const portfolioUrl = normalizeSafeUrl(payload.portfolioUrl || "");
    const resumeUrl = normalizeSafeUrl(payload.resumeUrl || "");
    const coverNote = typeof payload.coverNote === "string" ? payload.coverNote.trim() : "";
    const userId = payload.userId ? Number(payload.userId) : null;

    const errors = [];
    if (!internshipIdOrSlug) errors.push("Internship / job selection is required.");
    if (!fullName) errors.push("Full name is required.");
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.push("A valid email address is required.");
    }
    if (!phone || phone.replace(/\D/g, "").length < 7) {
      errors.push("A valid phone number is required.");
    }
    if (errors.length > 0) {
      throw createHttpError(400, errors.join(" "));
    }

    const client = await db.connect();
    try {
      await client.query("BEGIN");

      const internship = await internshipService.getInternshipByIdOrSlug(
        String(internshipIdOrSlug),
        client
      );
      if (!internship) {
        throw createHttpError(404, "Selected internship / job was not found.");
      }
      if (internship.status !== "published") {
        throw createHttpError(400, "This opportunity is not open for applications.");
      }
      if (internship.availableOpenings < 1) {
        throw createHttpError(409, "Sorry, all openings for this role are filled.");
      }

      const now = new Date().toISOString();
      const applicationRef = `XIJ-${new Date().getFullYear()}-${crypto
        .randomBytes(3)
        .toString("hex")
        .toUpperCase()}`;

      const insertRes = await client.query(
        `
          INSERT INTO internship_applications (
            application_ref, internship_id, user_id, full_name, email, phone,
            college_id, course_year, portfolio_url, resume_url, cover_note, status, created_at
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 'pending', $12)
          RETURNING id
        `,
        [
          applicationRef,
          internship.id,
          userId,
          fullName,
          email,
          phone,
          collegeId,
          courseYear,
          portfolioUrl,
          resumeUrl,
          coverNote,
          now,
        ]
      );

      await client.query("COMMIT");

      const createdRes = await db.query(
        `
          SELECT a.*, i.title AS internship_title, i.slug AS internship_slug,
                 i.company_name AS company_name, i.opportunity_type AS opportunity_type
          FROM internship_applications a
          JOIN internships i ON i.id = a.internship_id
          WHERE a.id = $1
        `,
        [insertRes.rows[0].id]
      );

      return {
        application: serializeInternshipApplicationRow(createdRes.rows[0]),
        updatedAvailableOpenings: internship.availableOpenings,
      };
    } catch (err) {
      await client.query("ROLLBACK").catch(() => {});
      throw err;
    } finally {
      client.release();
    }
  }

  async function listInternshipApplications({ internshipId = "", status = "" } = {}) {
    const clauses = [];
    const params = [];

    if (internshipId) {
      params.push(Number(internshipId));
      clauses.push(`a.internship_id = $${params.length}`);
    }
    if (status && status !== "all") {
      params.push(status);
      clauses.push(`a.status = $${params.length}`);
    }

    const whereSql = clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "";
    const res = await db.query(
      `
        SELECT a.*, i.title AS internship_title, i.slug AS internship_slug,
               i.company_name AS company_name, i.opportunity_type AS opportunity_type
        FROM internship_applications a
        JOIN internships i ON i.id = a.internship_id
        ${whereSql}
        ORDER BY a.id DESC
      `,
      params
    );

    return res.rows.map(serializeInternshipApplicationRow);
  }

  async function updateInternshipApplicationStatus(id, nextStatus) {
    if (!["pending", "shortlisted", "accepted", "rejected"].includes(nextStatus)) {
      throw createHttpError(400, "Invalid application status.");
    }

    const client = await db.connect();
    try {
      await client.query("BEGIN");

      const existingRes = await client.query(
        "SELECT * FROM internship_applications WHERE id = $1",
        [Number(id)]
      );
      const existing = existingRes.rows[0];
      if (!existing) {
        throw createHttpError(404, "Application not found.");
      }

      const internshipRes = await client.query(
        "SELECT * FROM internships WHERE id = $1",
        [existing.internship_id]
      );
      const internship = internshipRes.rows[0];
      const now = new Date().toISOString();

      // Decrement available_openings only when transitioning into 'accepted'; restore when leaving 'accepted'
      if (existing.status !== "accepted" && nextStatus === "accepted" && internship) {
        if (internship.available_openings < 1) {
          throw createHttpError(409, "No open seats left for this role.");
        }
        await client.query(
          "UPDATE internships SET available_openings = $1, updated_at = $2 WHERE id = $3",
          [Math.max(0, internship.available_openings - 1), now, internship.id]
        );
      } else if (existing.status === "accepted" && nextStatus !== "accepted" && internship) {
        const restored = Math.min(
          internship.total_openings,
          internship.available_openings + 1
        );
        await client.query(
          "UPDATE internships SET available_openings = $1, updated_at = $2 WHERE id = $3",
          [restored, now, internship.id]
        );
      }

      await client.query(
        "UPDATE internship_applications SET status = $1 WHERE id = $2",
        [nextStatus, existing.id]
      );
      await client.query("COMMIT");

      const updatedRes = await db.query(
        `
          SELECT a.*, i.title AS internship_title, i.slug AS internship_slug,
                 i.company_name AS company_name, i.opportunity_type AS opportunity_type
          FROM internship_applications a
          JOIN internships i ON i.id = a.internship_id
          WHERE a.id = $1
        `,
        [existing.id]
      );

      return serializeInternshipApplicationRow(updatedRes.rows[0]);
    } catch (err) {
      await client.query("ROLLBACK").catch(() => {});
      throw err;
    } finally {
      client.release();
    }
  }

  async function deleteInternshipApplication(id) {
    const client = await db.connect();
    try {
      await client.query("BEGIN");

      const existingRes = await client.query(
        "SELECT * FROM internship_applications WHERE id = $1",
        [Number(id)]
      );
      const existing = existingRes.rows[0];
      if (!existing) {
        throw createHttpError(404, "Application not found.");
      }

      if (existing.status === "accepted") {
        const internshipRes = await client.query(
          "SELECT * FROM internships WHERE id = $1",
          [existing.internship_id]
        );
        const internship = internshipRes.rows[0];
        if (internship) {
          const restored = Math.min(
            internship.total_openings,
            internship.available_openings + 1
          );
          await client.query(
            "UPDATE internships SET available_openings = $1, updated_at = $2 WHERE id = $3",
            [restored, new Date().toISOString(), internship.id]
          );
        }
      }

      await client.query("DELETE FROM internship_applications WHERE id = $1", [
        existing.id,
      ]);
      await client.query("COMMIT");
      return serializeInternshipApplicationRow(existing);
    } catch (err) {
      await client.query("ROLLBACK").catch(() => {});
      throw err;
    } finally {
      client.release();
    }
  }

  return {
    createInternshipApplication,
    listInternshipApplications,
    updateInternshipApplicationStatus,
    deleteInternshipApplication,
  };
}

module.exports = { createInternshipApplicationService };
