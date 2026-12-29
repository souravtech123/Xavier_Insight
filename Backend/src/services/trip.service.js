const { createHttpError } = require("../utils/errors");
const { ensureUniqueSlugForTable } = require("../utils/slug");
const { normalizeStringArray, normalizeItinerary } = require("../utils/normalize");
const { serializeTripRow, validateTripPayload } = require("../models/trip.model");

function createTripService(db) {
  async function getTripByIdOrSlug(idOrSlug, client = db) {
    const key = String(idOrSlug || "").trim();
    if (!key) return null;
    const isNumericId = /^\d+$/.test(key);
    const res = isNumericId
      ? await client.query("SELECT * FROM trips WHERE id = $1", [Number(key)])
      : await client.query("SELECT * FROM trips WHERE slug = $1", [key]);
    return serializeTripRow(res.rows[0]);
  }

  async function createTrip(payload) {
    validateTripPayload(payload, { isUpdate: false });
    const now = new Date().toISOString();
    const title = payload.title.trim();
    const slug = await ensureUniqueSlugForTable(
      db,
      "trips",
      payload.slug || title,
      null,
      "trip"
    );
    const totalSeats =
      payload.totalSeats !== undefined ? Number(payload.totalSeats) : 30;
    const availableSeats =
      payload.availableSeats !== undefined
        ? Math.min(Number(payload.availableSeats), totalSeats)
        : totalSeats;

    const res = await db.query(
      `
        INSERT INTO trips (
          slug, title, short_description, description, destination, duration,
          start_date, end_date, price, total_seats, available_seats, category,
          highlights, itinerary, inclusions, images, status, featured, created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20)
        RETURNING *
      `,
      [
        slug,
        title,
        payload.shortDescription.trim(),
        payload.description.trim(),
        payload.destination.trim(),
        payload.duration.trim(),
        String(payload.startDate || "").trim(),
        String(payload.endDate || "").trim(),
        Number(payload.price),
        totalSeats,
        availableSeats,
        String(payload.category || "Adventure").trim() || "Adventure",
        JSON.stringify(normalizeStringArray(payload.highlights)),
        JSON.stringify(normalizeItinerary(payload.itinerary)),
        JSON.stringify(normalizeStringArray(payload.inclusions)),
        JSON.stringify(normalizeStringArray(payload.images)),
        payload.status === "draft" ? "draft" : "published",
        payload.featured ? 1 : 0,
        now,
        now,
      ]
    );

    return serializeTripRow(res.rows[0]);
  }

  async function listTrips({ status = "all", search = "", category = "", featured = "" } = {}) {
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
        `(LOWER(title) LIKE ${p} OR LOWER(destination) LIKE ${p} OR LOWER(short_description) LIKE ${p} OR LOWER(category) LIKE ${p})`
      );
    }

    const whereSql = clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "";
    const res = await db.query(
      `SELECT * FROM trips ${whereSql} ORDER BY featured DESC, id DESC`,
      params
    );
    return res.rows.map(serializeTripRow);
  }

  async function updateTrip(idOrSlug, payload) {
    const existing = await getTripByIdOrSlug(idOrSlug);
    if (!existing) {
      throw createHttpError(404, "Trip not found.");
    }

    validateTripPayload(payload, { isUpdate: true });

    const nextTitle =
      payload.title !== undefined ? payload.title.trim() : existing.title;
    const nextSlug =
      payload.slug !== undefined && String(payload.slug).trim()
        ? await ensureUniqueSlugForTable(
            db,
            "trips",
            String(payload.slug),
            existing.id,
            "trip"
          )
        : existing.slug;
    const nextTotalSeats =
      payload.totalSeats !== undefined
        ? Number(payload.totalSeats)
        : existing.totalSeats;
    const rawAvailableSeats =
      payload.availableSeats !== undefined
        ? Number(payload.availableSeats)
        : existing.availableSeats;
    const nextAvailableSeats = Math.max(0, Math.min(rawAvailableSeats, nextTotalSeats));
    const now = new Date().toISOString();

    const res = await db.query(
      `
        UPDATE trips SET
          slug = $1,
          title = $2,
          short_description = $3,
          description = $4,
          destination = $5,
          duration = $6,
          start_date = $7,
          end_date = $8,
          price = $9,
          total_seats = $10,
          available_seats = $11,
          category = $12,
          highlights = $13,
          itinerary = $14,
          inclusions = $15,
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
        payload.destination !== undefined
          ? payload.destination.trim()
          : existing.destination,
        payload.duration !== undefined ? payload.duration.trim() : existing.duration,
        payload.startDate !== undefined
          ? String(payload.startDate).trim()
          : existing.startDate,
        payload.endDate !== undefined
          ? String(payload.endDate).trim()
          : existing.endDate,
        payload.price !== undefined ? Number(payload.price) : existing.price,
        nextTotalSeats,
        nextAvailableSeats,
        payload.category !== undefined
          ? String(payload.category).trim() || "Adventure"
          : existing.category,
        JSON.stringify(
          payload.highlights !== undefined
            ? normalizeStringArray(payload.highlights)
            : existing.highlights
        ),
        JSON.stringify(
          payload.itinerary !== undefined
            ? normalizeItinerary(payload.itinerary)
            : existing.itinerary
        ),
        JSON.stringify(
          payload.inclusions !== undefined
            ? normalizeStringArray(payload.inclusions)
            : existing.inclusions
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

    return serializeTripRow(res.rows[0]);
  }

  async function deleteTrip(idOrSlug) {
    const existing = await getTripByIdOrSlug(idOrSlug);
    if (!existing) {
      throw createHttpError(404, "Trip not found.");
    }
    await db.query("DELETE FROM trips WHERE id = $1", [existing.id]);
    return existing;
  }

  return {
    listTrips,
    getTripByIdOrSlug,
    createTrip,
    updateTrip,
    deleteTrip,
  };
}

module.exports = { createTripService };
