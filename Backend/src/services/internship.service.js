const { createHttpError } = require("../utils/errors");
const { ensureUniqueSlugForTable } = require("../utils/slug");
const { normalizeStringArray } = require("../utils/normalize");
const {
  serializeInternshipRow,
  validateInternshipPayload,
} = require("../models/internship.model");

function createInternshipService(db) {
  async function getInternshipByIdOrSlug(idOrSlug, client = db) {
    const key = String(idOrSlug || "").trim();
    if (!key) return null;
    const isNumericId = /^\d+$/.test(key);
    const res = isNumericId
      ? await client.query("SELECT * FROM internships WHERE id = $1", [Number(key)])
      : await client.query("SELECT * FROM internships WHERE slug = $1", [key]);
    return serializeInternshipRow(res.rows[0]);
  }

  async function createInternship(payload) {
    validateInternshipPayload(payload, { isUpdate: false });
    const now = new Date().toISOString();
    const title = payload.title.trim();
    const slug = await ensureUniqueSlugForTable(
      db,
      "internships",
      payload.slug || `${title}-${payload.companyName}`,
      null,
      "role"
    );
    const totalOpenings =
      payload.totalOpenings !== undefined ? Number(payload.totalOpenings) : 5;
    const availableOpenings =
      payload.availableOpenings !== undefined
        ? Math.min(Number(payload.availableOpenings), totalOpenings)
        : totalOpenings;

    const res = await db.query(
      `
        INSERT INTO internships (
          slug, title, company_name, short_description, description,
          opportunity_type, work_mode, location, stipend, duration,
          apply_deadline, total_openings, available_openings, skills,
          perks, images, status, featured, created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20)
        RETURNING *
      `,
      [
        slug,
        title,
        payload.companyName.trim(),
        payload.shortDescription.trim(),
        payload.description.trim(),
        String(payload.opportunityType || "Internship").trim() || "Internship",
        String(payload.workMode || "Hybrid").trim() || "Hybrid",
        String(payload.location || "Mumbai").trim() || "Mumbai",
        String(payload.stipend || "Unpaid / Certificate").trim() || "Unpaid / Certificate",
        String(payload.duration || "3 Months").trim() || "3 Months",
        String(payload.applyDeadline || "").trim(),
        totalOpenings,
        availableOpenings,
        JSON.stringify(normalizeStringArray(payload.skills)),
        JSON.stringify(normalizeStringArray(payload.perks)),
        JSON.stringify(normalizeStringArray(payload.images)),
        payload.status === "draft" ? "draft" : "published",
        payload.featured ? 1 : 0,
        now,
        now,
      ]
    );

    return serializeInternshipRow(res.rows[0]);
  }

  async function listInternships({
    status = "all",
    search = "",
    opportunityType = "",
    workMode = "",
    featured = "",
  } = {}) {
    const clauses = [];
    const params = [];

    if (status && status !== "all") {
      params.push(status);
      clauses.push(`status = $${params.length}`);
    }

    if (opportunityType && opportunityType !== "all" && opportunityType !== "All") {
      params.push(opportunityType);
      clauses.push(`LOWER(opportunity_type) = LOWER($${params.length})`);
    }

    if (workMode && workMode !== "all" && workMode !== "All") {
      params.push(workMode);
      clauses.push(`LOWER(work_mode) = LOWER($${params.length})`);
    }

    if (featured === "true" || featured === true) {
      clauses.push("featured = 1");
    }

    if (search && search.trim()) {
      const q = `%${search.trim().toLowerCase()}%`;
      params.push(q);
      const p = `$${params.length}`;
      clauses.push(
        `(LOWER(title) LIKE ${p} OR LOWER(company_name) LIKE ${p} OR LOWER(short_description) LIKE ${p} OR LOWER(location) LIKE ${p})`
      );
    }

    const whereSql = clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "";
    const res = await db.query(
      `SELECT * FROM internships ${whereSql} ORDER BY featured DESC, id DESC`,
      params
    );
    return res.rows.map(serializeInternshipRow);
  }

  async function updateInternship(idOrSlug, payload) {
    const existing = await getInternshipByIdOrSlug(idOrSlug);
    if (!existing) {
      throw createHttpError(404, "Internship / job opportunity not found.");
    }

    validateInternshipPayload(payload, { isUpdate: true });

    const nextTitle =
      payload.title !== undefined ? payload.title.trim() : existing.title;
    const nextSlug =
      payload.slug !== undefined && String(payload.slug).trim()
        ? await ensureUniqueSlugForTable(
            db,
            "internships",
            String(payload.slug),
            existing.id,
            "role"
          )
        : existing.slug;
    const nextTotalOpenings =
      payload.totalOpenings !== undefined
        ? Number(payload.totalOpenings)
        : existing.totalOpenings;
    const rawAvailableOpenings =
      payload.availableOpenings !== undefined
        ? Number(payload.availableOpenings)
        : existing.availableOpenings;
    const nextAvailableOpenings = Math.max(
      0,
      Math.min(rawAvailableOpenings, nextTotalOpenings)
    );
    const now = new Date().toISOString();

    const res = await db.query(
      `
        UPDATE internships SET
          slug = $1,
          title = $2,
          company_name = $3,
          short_description = $4,
          description = $5,
          opportunity_type = $6,
          work_mode = $7,
          location = $8,
          stipend = $9,
          duration = $10,
          apply_deadline = $11,
          total_openings = $12,
          available_openings = $13,
          skills = $14,
          perks = $15,
          images = $16,
          status = $17,
          featured = $18,
          updated_at = $19
        WHERE id = $20
        RETURNING *
      `,
      [
        nextSlug,
        nextTitle,
        payload.companyName !== undefined
          ? payload.companyName.trim()
          : existing.companyName,
        payload.shortDescription !== undefined
          ? payload.shortDescription.trim()
          : existing.shortDescription,
        payload.description !== undefined
          ? payload.description.trim()
          : existing.description,
        payload.opportunityType !== undefined
          ? String(payload.opportunityType).trim() || "Internship"
          : existing.opportunityType,
        payload.workMode !== undefined
          ? String(payload.workMode).trim() || "Hybrid"
          : existing.workMode,
        payload.location !== undefined
          ? String(payload.location).trim() || "Mumbai"
          : existing.location,
        payload.stipend !== undefined
          ? String(payload.stipend).trim() || "Unpaid / Certificate"
          : existing.stipend,
        payload.duration !== undefined
          ? String(payload.duration).trim() || "3 Months"
          : existing.duration,
        payload.applyDeadline !== undefined
          ? String(payload.applyDeadline).trim()
          : existing.applyDeadline,
        nextTotalOpenings,
        nextAvailableOpenings,
        JSON.stringify(
          payload.skills !== undefined
            ? normalizeStringArray(payload.skills)
            : existing.skills
        ),
        JSON.stringify(
          payload.perks !== undefined
            ? normalizeStringArray(payload.perks)
            : existing.perks
        ),
        JSON.stringify(
          payload.images !== undefined
            ? normalizeStringArray(payload.images)
            : existing.images
        ),
        payload.status !== undefined ? payload.status : existing.status,
        payload.featured !== undefined
          ? payload.featured
            ? 1
            : 0
          : existing.featured
            ? 1
            : 0,
        now,
        existing.id,
      ]
    );

    return serializeInternshipRow(res.rows[0]);
  }

  async function deleteInternship(idOrSlug) {
    const existing = await getInternshipByIdOrSlug(idOrSlug);
    if (!existing) {
      throw createHttpError(404, "Internship / job opportunity not found.");
    }
    await db.query("DELETE FROM internships WHERE id = $1", [existing.id]);
    return existing;
  }

  return {
    listInternships,
    getInternshipByIdOrSlug,
    createInternship,
    updateInternship,
    deleteInternship,
  };
}

module.exports = { createInternshipService };
