const { createHttpError } = require("../utils/errors");
const { serializeAdRow, validateAdPayload } = require("../models/ad.model");

function createAdService(db) {
  async function getAdById(id) {
    const numericId = Number(id);
    if (!Number.isInteger(numericId) || numericId < 1) return null;
    const res = await db.query("SELECT * FROM ads WHERE id = $1", [numericId]);
    return serializeAdRow(res.rows[0]);
  }

  async function createAd(payload) {
    validateAdPayload(payload, { isUpdate: false });
    const now = new Date().toISOString();

    const res = await db.query(
      `
        INSERT INTO ads (
          title, subtitle, advertiser_name, ad_type, placement,
          image_url, cta_label, target_url, revenue_amount,
          start_date, end_date, clicks, impressions, status, featured,
          created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 0, 0, $12, $13, $14, $15)
        RETURNING *
      `,
      [
        payload.title.trim(),
        String(payload.subtitle || "").trim(),
        payload.advertiserName.trim(),
        ["festive", "company", "announcement"].includes(payload.adType)
          ? payload.adType
          : "company",
        String(payload.placement || "home-banner").trim() || "home-banner",
        String(payload.imageUrl || "").trim(),
        String(payload.ctaLabel || "Learn More").trim() || "Learn More",
        String(payload.targetUrl || "").trim(),
        Number(payload.revenueAmount ?? 0),
        String(payload.startDate || "").trim(),
        String(payload.endDate || "").trim(),
        payload.status === "draft" ? "draft" : "published",
        payload.featured !== undefined ? (payload.featured ? 1 : 0) : 1,
        now,
        now,
      ]
    );

    return serializeAdRow(res.rows[0]);
  }

  async function listAds({ status = "all", adType = "", placement = "" } = {}) {
    const clauses = [];
    const params = [];

    if (status && status !== "all") {
      params.push(status);
      clauses.push(`status = $${params.length}`);
    }
    if (adType && adType !== "all") {
      params.push(adType);
      clauses.push(`LOWER(ad_type) = LOWER($${params.length})`);
    }
    if (placement && placement !== "all") {
      params.push(placement);
      clauses.push(`LOWER(placement) = LOWER($${params.length})`);
    }

    const whereSql = clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "";
    const res = await db.query(
      `SELECT * FROM ads ${whereSql} ORDER BY featured DESC, id DESC`,
      params
    );
    return res.rows.map(serializeAdRow);
  }

  async function updateAd(id, payload) {
    const existing = await getAdById(id);
    if (!existing) {
      throw createHttpError(404, "Ad not found.");
    }

    validateAdPayload(payload, { isUpdate: true });
    const now = new Date().toISOString();

    const res = await db.query(
      `
        UPDATE ads SET
          title = $1,
          subtitle = $2,
          advertiser_name = $3,
          ad_type = $4,
          placement = $5,
          image_url = $6,
          cta_label = $7,
          target_url = $8,
          revenue_amount = $9,
          start_date = $10,
          end_date = $11,
          status = $12,
          featured = $13,
          updated_at = $14
        WHERE id = $15
        RETURNING *
      `,
      [
        payload.title !== undefined ? payload.title.trim() : existing.title,
        payload.subtitle !== undefined
          ? String(payload.subtitle).trim()
          : existing.subtitle,
        payload.advertiserName !== undefined
          ? payload.advertiserName.trim()
          : existing.advertiserName,
        payload.adType !== undefined ? payload.adType : existing.adType,
        payload.placement !== undefined
          ? String(payload.placement).trim() || "home-banner"
          : existing.placement,
        payload.imageUrl !== undefined
          ? String(payload.imageUrl).trim()
          : existing.imageUrl,
        payload.ctaLabel !== undefined
          ? String(payload.ctaLabel).trim() || "Learn More"
          : existing.ctaLabel,
        payload.targetUrl !== undefined
          ? String(payload.targetUrl).trim()
          : existing.targetUrl,
        payload.revenueAmount !== undefined
          ? Number(payload.revenueAmount)
          : existing.revenueAmount,
        payload.startDate !== undefined
          ? String(payload.startDate).trim()
          : existing.startDate,
        payload.endDate !== undefined
          ? String(payload.endDate).trim()
          : existing.endDate,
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

    return serializeAdRow(res.rows[0]);
  }

  async function deleteAd(id) {
    const existing = await getAdById(id);
    if (!existing) {
      throw createHttpError(404, "Ad not found.");
    }
    await db.query("DELETE FROM ads WHERE id = $1", [existing.id]);
    return existing;
  }

  async function trackAdClick(id) {
    const existing = await getAdById(id);
    if (!existing) {
      throw createHttpError(404, "Ad not found.");
    }
    const res = await db.query(
      "UPDATE ads SET clicks = clicks + 1 WHERE id = $1 RETURNING *",
      [existing.id]
    );
    return serializeAdRow(res.rows[0]);
  }

  async function trackAdImpression(id) {
    const existing = await getAdById(id);
    if (!existing) {
      throw createHttpError(404, "Ad not found.");
    }
    const res = await db.query(
      "UPDATE ads SET impressions = impressions + 1 WHERE id = $1 RETURNING *",
      [existing.id]
    );
    return serializeAdRow(res.rows[0]);
  }

  return {
    listAds,
    getAdById,
    createAd,
    updateAd,
    deleteAd,
    trackAdClick,
    trackAdImpression,
  };
}

module.exports = { createAdService };
