const crypto = require("node:crypto");
const { createHttpError } = require("../utils/errors");
const { serializeRegistrationRow } = require("../models/registration.model");

function createRegistrationService(db, eventService) {
  async function createRegistration(payload) {
    if (!payload || typeof payload !== "object") {
      throw createHttpError(400, "Invalid registration payload.");
    }

    const eventIdOrSlug = payload.eventId ?? payload.eventSlug;
    const fullName = typeof payload.fullName === "string" ? payload.fullName.trim() : "";
    const email = typeof payload.email === "string" ? payload.email.trim() : "";
    const phone = typeof payload.phone === "string" ? payload.phone.trim() : "";
    const collegeId = typeof payload.collegeId === "string" ? payload.collegeId.trim() : "";
    const department = typeof payload.department === "string" ? payload.department.trim() : "";
    const yearOfStudy = typeof payload.yearOfStudy === "string" ? payload.yearOfStudy.trim() : "";
    const specialRequests =
      typeof payload.specialRequests === "string" ? payload.specialRequests.trim() : "";
    const tickets = Number(payload.tickets ?? 1);

    const errors = [];
    if (!eventIdOrSlug) errors.push("Event selection is required.");
    if (!fullName) errors.push("Full name is required.");
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.push("A valid email address is required.");
    }
    if (!phone || phone.replace(/\D/g, "").length < 7) {
      errors.push("A valid phone number is required.");
    }
    if (!Number.isInteger(tickets) || tickets < 1 || tickets > 20) {
      errors.push("Passes must be between 1 and 20.");
    }
    if (errors.length > 0) {
      throw createHttpError(400, errors.join(" "));
    }

    const client = await db.connect();
    try {
      await client.query("BEGIN");

      const event = await eventService.getEventByIdOrSlug(String(eventIdOrSlug), client);
      if (!event) {
        throw createHttpError(404, "Selected event was not found.");
      }
      if (event.status !== "published") {
        throw createHttpError(400, "This event is not open for registration.");
      }
      if (event.availableSpots < tickets) {
        throw createHttpError(
          409,
          event.availableSpots === 0
            ? "Sorry, registrations for this event are full."
            : `Only ${event.availableSpots} spot(s) left for this event.`
        );
      }

      const now = new Date().toISOString();
      const totalAmount = Number((event.price * tickets).toFixed(2));
      const registrationRef = `XIE-${new Date().getFullYear()}-${crypto
        .randomBytes(3)
        .toString("hex")
        .toUpperCase()}`;

      const insertRes = await client.query(
        `
          INSERT INTO event_registrations (
            registration_ref, event_id, full_name, email, phone, college_id,
            department, year_of_study, tickets, total_amount, special_requests, status, created_at
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 'confirmed', $12)
          RETURNING id
        `,
        [
          registrationRef,
          event.id,
          fullName,
          email,
          phone,
          collegeId,
          department,
          yearOfStudy,
          tickets,
          totalAmount,
          specialRequests,
          now,
        ]
      );

      const nextAvailableSpots = Math.max(0, event.availableSpots - tickets);
      await client.query(
        "UPDATE events SET available_spots = $1, updated_at = $2 WHERE id = $3",
        [nextAvailableSpots, now, event.id]
      );

      await client.query("COMMIT");

      const createdRes = await db.query(
        `
          SELECT r.*, e.title AS event_title, e.slug AS event_slug, e.venue AS event_venue, e.event_date AS event_date
          FROM event_registrations r
          JOIN events e ON e.id = r.event_id
          WHERE r.id = $1
        `,
        [insertRes.rows[0].id]
      );

      return {
        registration: serializeRegistrationRow(createdRes.rows[0]),
        updatedAvailableSpots: event.availableSpots - tickets,
      };
    } catch (err) {
      await client.query("ROLLBACK").catch(() => {});
      throw err;
    } finally {
      client.release();
    }
  }

  async function listRegistrations({ eventId = "", status = "" } = {}) {
    const clauses = [];
    const params = [];

    if (eventId) {
      params.push(Number(eventId));
      clauses.push(`r.event_id = $${params.length}`);
    }
    if (status && status !== "all") {
      params.push(status);
      clauses.push(`r.status = $${params.length}`);
    }

    const whereSql = clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "";
    const res = await db.query(
      `
        SELECT r.*, e.title AS event_title, e.slug AS event_slug, e.venue AS event_venue, e.event_date AS event_date
        FROM event_registrations r
        JOIN events e ON e.id = r.event_id
        ${whereSql}
        ORDER BY r.id DESC
      `,
      params
    );

    return res.rows.map(serializeRegistrationRow);
  }

  async function updateRegistrationStatus(id, nextStatus) {
    if (!["confirmed", "pending", "cancelled"].includes(nextStatus)) {
      throw createHttpError(400, "Invalid registration status.");
    }

    const client = await db.connect();
    try {
      await client.query("BEGIN");

      const existingRes = await client.query(
        "SELECT * FROM event_registrations WHERE id = $1",
        [Number(id)]
      );
      const existing = existingRes.rows[0];
      if (!existing) {
        throw createHttpError(404, "Registration not found.");
      }

      const eventRes = await client.query("SELECT * FROM events WHERE id = $1", [
        existing.event_id,
      ]);
      const event = eventRes.rows[0];
      const now = new Date().toISOString();

      if (existing.status !== "cancelled" && nextStatus === "cancelled" && event) {
        const restoredSpots = Math.min(
          event.total_spots,
          event.available_spots + existing.tickets
        );
        await client.query(
          "UPDATE events SET available_spots = $1, updated_at = $2 WHERE id = $3",
          [restoredSpots, now, event.id]
        );
      } else if (existing.status === "cancelled" && nextStatus !== "cancelled" && event) {
        if (event.available_spots < existing.tickets) {
          throw createHttpError(409, "Not enough spots available to re-confirm registration.");
        }
        const nextSpots = Math.max(0, event.available_spots - existing.tickets);
        await client.query(
          "UPDATE events SET available_spots = $1, updated_at = $2 WHERE id = $3",
          [nextSpots, now, event.id]
        );
      }

      await client.query("UPDATE event_registrations SET status = $1 WHERE id = $2", [
        nextStatus,
        existing.id,
      ]);
      await client.query("COMMIT");

      const updatedRes = await db.query(
        `
          SELECT r.*, e.title AS event_title, e.slug AS event_slug, e.venue AS event_venue, e.event_date AS event_date
          FROM event_registrations r
          JOIN events e ON e.id = r.event_id
          WHERE r.id = $1
        `,
        [existing.id]
      );

      return serializeRegistrationRow(updatedRes.rows[0]);
    } catch (err) {
      await client.query("ROLLBACK").catch(() => {});
      throw err;
    } finally {
      client.release();
    }
  }

  return {
    createRegistration,
    listRegistrations,
    updateRegistrationStatus,
  };
}

module.exports = { createRegistrationService };
