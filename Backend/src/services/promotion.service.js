const { createHttpError } = require("../utils/errors");
const { ensureUniqueSlugForTable } = require("../utils/slug");
const { normalizeStringArray } = require("../utils/normalize");
const {
  serializePromotionRow,
  validatePromotionPayload,
} = require("../models/promotion.model");

function createPromotionService(db) {
  async function getPromotionByIdOrSlug(idOrSlug, client = db) {
    const key = String(idOrSlug || "").trim();
    if (!key) return null;
    const isNumericId = /^\d+$/.test(key);
    const res = isNumericId
      ? await client.query("SELECT * FROM promotions WHERE id = $1", [Number(key)])
      : await client.query("SELECT * FROM promotions WHERE slug = $1", [key]);
    return serializePromotionRow(res.rows[0]);
  }

  async function createPromotion(payload) {
    validatePromotionPayload(payload, { isUpdate: false });
    const now = new Date().toISOString();
    const title = payload.title.trim();
    const slug = await ensureUniqueSlugForTable(
      db,
      "promotions",
      payload.slug || title,
      null,
      "promo"
    );
    const totalSlots =
      payload.totalSlots !== undefined ? Number(payload.totalSlots) : 10;
    const availableSlots =
      payload.availableSlots !== undefined
        ? Math.min(Number(payload.availableSlots), totalSlots)
        : totalSlots;

    const res = await db.query(
      `
        INSERT INTO promotions (
          slug, title, short_description, description, channel, placement,
          duration, estimated_reach, price, total_slots, available_slots,
          deliverables, guidelines, images, status, featured, created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18)
        RETURNING *
      `,
      [
        slug,
        title,
        payload.shortDescription.trim(),
        payload.description.trim(),
        String(payload.channel || "Instagram & Reels").trim() || "Instagram & Reels",
        payload.placement.trim(),
        payload.duration.trim(),
        String(payload.estimatedReach || "").trim(),
        Number(payload.price ?? 0),
        totalSlots,
        availableSlots,
        JSON.stringify(normalizeStringArray(payload.deliverables)),
        JSON.stringify(normalizeStringArray(payload.guidelines)),
        JSON.stringify(normalizeStringArray(payload.images)),
        payload.status === "draft" ? "draft" : "published",
        payload.featured ? 1 : 0,
        now,
        now,
      ]
    );

    return serializePromotionRow(res.rows[0]);
  }

  async function listPromotions({
    status = "all",
    search = "",
    channel = "",
    featured = "",
    availableOnly = "",
  } = {}) {
    const clauses = [];
    const params = [];

    if (status && status !== "all") {
      params.push(status);
      clauses.push(`status = $${params.length}`);
    }

    if (channel && channel !== "all") {
      params.push(channel);
      clauses.push(`LOWER(channel) = LOWER($${params.length})`);
    }

    if (featured === "true" || featured === true) {
      clauses.push("featured = 1");
    }

    if (availableOnly === "true" || availableOnly === true) {
      clauses.push("available_slots > 0");
    }

    if (search && search.trim()) {
      const q = `%${search.trim().toLowerCase()}%`;
      params.push(q);
      const p = `$${params.length}`;
      clauses.push(
        `(LOWER(title) LIKE ${p} OR LOWER(channel) LIKE ${p} OR LOWER(placement) LIKE ${p} OR LOWER(short_description) LIKE ${p})`
      );
    }

    const whereSql = clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "";
    const res = await db.query(
      `SELECT * FROM promotions ${whereSql} ORDER BY featured DESC, id DESC`,
      params
    );
    return res.rows.map(serializePromotionRow);
  }

  async function updatePromotion(idOrSlug, payload) {
    const existing = await getPromotionByIdOrSlug(idOrSlug);
    if (!existing) {
      throw createHttpError(404, "Paid promotion package not found.");
    }

    validatePromotionPayload(payload, { isUpdate: true });

    const nextTitle =
      payload.title !== undefined ? payload.title.trim() : existing.title;
    const nextSlug =
      payload.slug !== undefined && String(payload.slug).trim()
        ? await ensureUniqueSlugForTable(
            db,
            "promotions",
            String(payload.slug),
            existing.id,
            "promo"
          )
        : existing.slug;
    const nextTotalSlots =
      payload.totalSlots !== undefined
        ? Number(payload.totalSlots)
        : existing.totalSlots;
    const rawAvailableSlots =
      payload.availableSlots !== undefined
        ? Number(payload.availableSlots)
        : existing.availableSlots;
    const nextAvailableSlots = Math.max(0, Math.min(rawAvailableSlots, nextTotalSlots));
    const now = new Date().toISOString();

    const res = await db.query(
      `
        UPDATE promotions SET
          slug = $1,
          title = $2,
          short_description = $3,
          description = $4,
          channel = $5,
          placement = $6,
          duration = $7,
          estimated_reach = $8,
          price = $9,
          total_slots = $10,
          available_slots = $11,
          deliverables = $12,
          guidelines = $13,
          images = $14,
          status = $15,
          featured = $16,
          updated_at = $17
        WHERE id = $18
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
        payload.channel !== undefined
          ? String(payload.channel).trim() || "Instagram & Reels"
          : existing.channel,
        payload.placement !== undefined
          ? payload.placement.trim()
          : existing.placement,
        payload.duration !== undefined
          ? payload.duration.trim()
          : existing.duration,
        payload.estimatedReach !== undefined
          ? String(payload.estimatedReach).trim()
          : existing.estimatedReach,
        payload.price !== undefined ? Number(payload.price) : existing.price,
        nextTotalSlots,
        nextAvailableSlots,
        JSON.stringify(
          payload.deliverables !== undefined
            ? normalizeStringArray(payload.deliverables)
            : existing.deliverables
        ),
        JSON.stringify(
          payload.guidelines !== undefined
            ? normalizeStringArray(payload.guidelines)
            : existing.guidelines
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

    return serializePromotionRow(res.rows[0]);
  }

  async function deletePromotion(idOrSlug) {
    const existing = await getPromotionByIdOrSlug(idOrSlug);
    if (!existing) {
      throw createHttpError(404, "Paid promotion package not found.");
    }
    await db.query("DELETE FROM promotions WHERE id = $1", [existing.id]);
    return existing;
  }

  return {
    listPromotions,
    getPromotionByIdOrSlug,
    createPromotion,
    updatePromotion,
    deletePromotion,
  };
}

module.exports = { createPromotionService };
