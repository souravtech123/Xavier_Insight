const { createHttpError } = require("../utils/errors");
const { ensureUniqueSlugForTable } = require("../utils/slug");
const { normalizeStringArray, normalizeSchedule } = require("../utils/normalize");
const { serializeEventRow, validateEventPayload } = require("../models/event.model");

function createEventService(db) {
  async function getEventByIdOrSlug(idOrSlug, client = db) {
    const key = String(idOrSlug || "").trim();
    if (!key) return null;
    const isNumericId = /^\d+$/.test(key);
    const res = isNumericId
      ? await client.query("SELECT * FROM events WHERE id = $1", [Number(key)])
      : await client.query("SELECT * FROM events WHERE slug = $1", [key]);
    return serializeEventRow(res.rows[0]);
  }

  async function createEvent(payload) {
    validateEventPayload(payload, { isUpdate: false });
    const now = new Date().toISOString();
    const title = payload.title.trim();
    const slug = await ensureUniqueSlugForTable(
      db,
      "events",
      payload.slug || title,
      null,
      "event"
    );
    const totalSpots =
      payload.totalSpots !== undefined ? Number(payload.totalSpots) : 100;
    const availableSpots =
      payload.availableSpots !== undefined
        ? Math.min(Number(payload.availableSpots), totalSpots)
        : totalSpots;

    const res = await db.query(
      `
        INSERT INTO events (
          slug, title, short_description, description, venue,
          event_date, event_time, dress_code, price, total_spots, available_spots, category,
          highlights, schedule, perks, images, status, featured, created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20)
        RETURNING *
      `,
      [
        slug,
        title,
        payload.shortDescription.trim(),
        payload.description.trim(),
        payload.venue.trim(),
        String(payload.eventDate || "").trim(),
        String(payload.eventTime || "").trim(),
        String(payload.dressCode || "").trim(),
        Number(payload.price ?? 0),
        totalSpots,
        availableSpots,
        String(payload.category || "Freshers").trim() || "Freshers",
        JSON.stringify(normalizeStringArray(payload.highlights)),
        JSON.stringify(normalizeSchedule(payload.schedule)),
        JSON.stringify(normalizeStringArray(payload.perks)),
        JSON.stringify(normalizeStringArray(payload.images)),
        payload.status === "draft" ? "draft" : "published",
        payload.featured ? 1 : 0,
        now,
        now,
      ]
    );

    return serializeEventRow(res.rows[0]);
  }

  async function listEvents({ status = "all", search = "", category = "", featured = "" } = {}) {
    const clauses = [];
    const params = [];

    if (status && status !== "all") {
      params.push(status);
      clauses.push(`status = $${params.length}`);
    }

    if (category && category !== "all") {
      params.push(category);
      clauses.push(`LOWER(category) = LOWER($${params.length})`);
    }

    if (featured === "true" || featured === true) {
      clauses.push("featured = 1");
    }

    if (search && search.trim()) {
      const q = `%${search.trim().toLowerCase()}%`;
      params.push(q);
      const p = `$${params.length}`;
      clauses.push(
        `(LOWER(title) LIKE ${p} OR LOWER(venue) LIKE ${p} OR LOWER(short_description) LIKE ${p} OR LOWER(category) LIKE ${p})`
      );
    }

    const whereSql = clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "";
    const res = await db.query(
      `SELECT * FROM events ${whereSql} ORDER BY featured DESC, id DESC`,
      params
    );
    return res.rows.map(serializeEventRow);
  }

  async function updateEvent(idOrSlug, payload) {
    const existing = await getEventByIdOrSlug(idOrSlug);
    if (!existing) {
      throw createHttpError(404, "Event not found.");
    }

    validateEventPayload(payload, { isUpdate: true });

    const nextTitle =
      payload.title !== undefined ? payload.title.trim() : existing.title;
    const nextSlug =
      payload.slug !== undefined && String(payload.slug).trim()
        ? await ensureUniqueSlugForTable(
            db,
            "events",
            String(payload.slug),
            existing.id,
            "event"
          )
        : existing.slug;
    const nextTotalSpots =
      payload.totalSpots !== undefined
        ? Number(payload.totalSpots)
        : existing.totalSpots;
    const rawAvailableSpots =
      payload.availableSpots !== undefined
        ? Number(payload.availableSpots)
        : existing.availableSpots;
    const nextAvailableSpots = Math.max(0, Math.min(rawAvailableSpots, nextTotalSpots));
    const now = new Date().toISOString();

    const res = await db.query(
      `
        UPDATE events SET
          slug = $1,
          title = $2,
          short_description = $3,
          description = $4,
          venue = $5,
          event_date = $6,
          event_time = $7,
          dress_code = $8,
          price = $9,
          total_spots = $10,
          available_spots = $11,
          category = $12,
          highlights = $13,
          schedule = $14,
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
        payload.shortDescription !== undefined
          ? payload.shortDescription.trim()
          : existing.shortDescription,
        payload.description !== undefined
          ? payload.description.trim()
          : existing.description,
        payload.venue !== undefined ? payload.venue.trim() : existing.venue,
        payload.eventDate !== undefined
          ? String(payload.eventDate).trim()
          : existing.eventDate,
        payload.eventTime !== undefined
          ? String(payload.eventTime).trim()
          : existing.eventTime,
        payload.dressCode !== undefined
          ? String(payload.dressCode).trim()
          : existing.dressCode,
        payload.price !== undefined ? Number(payload.price) : existing.price,
        nextTotalSpots,
        nextAvailableSpots,
        payload.category !== undefined
          ? String(payload.category).trim() || "Freshers"
          : existing.category,
        JSON.stringify(
          payload.highlights !== undefined
            ? normalizeStringArray(payload.highlights)
            : existing.highlights
        ),
        JSON.stringify(
          payload.schedule !== undefined
            ? normalizeSchedule(payload.schedule)
            : existing.schedule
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

    return serializeEventRow(res.rows[0]);
  }

  async function deleteEvent(idOrSlug) {
    const existing = await getEventByIdOrSlug(idOrSlug);
    if (!existing) {
      throw createHttpError(404, "Event not found.");
    }
    await db.query("DELETE FROM events WHERE id = $1", [existing.id]);
    return existing;
  }

  return {
    listEvents,
    getEventByIdOrSlug,
    createEvent,
    updateEvent,
    deleteEvent,
  };
}

module.exports = { createEventService };
