const { createHttpError } = require("../utils/errors");
const { normalizeSafeUrl } = require("../utils/normalize");

function serializeAdRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    title: row.title,
    subtitle: row.subtitle || "",
    advertiserName: row.advertiser_name || "Xavier's Insight",
    adType: row.ad_type || "company",
    placement: row.placement || "home-banner",
    imageUrl: row.image_url || "",
    ctaLabel: row.cta_label || "Learn More",
    targetUrl: row.target_url || "",
    revenueAmount: Number(row.revenue_amount || 0),
    startDate: row.start_date || "",
    endDate: row.end_date || "",
    clicks: Number(row.clicks || 0),
    impressions: Number(row.impressions || 0),
    status: row.status,
    featured: Boolean(row.featured),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function validateAdPayload(payload, { isUpdate = false } = {}) {
  if (!payload || typeof payload !== "object") {
    throw createHttpError(400, "Invalid request body.");
  }

  const errors = [];
  const title = typeof payload.title === "string" ? payload.title.trim() : "";
  const advertiserName =
    typeof payload.advertiserName === "string" ? payload.advertiserName.trim() : "";

  if (!isUpdate || payload.title !== undefined) {
    if (!title) errors.push("Ad headline / title is required.");
  }
  if (!isUpdate || payload.advertiserName !== undefined) {
    if (!advertiserName) errors.push("Advertiser / company name is required.");
  }
  if (
    payload.adType !== undefined &&
    !["festive", "company", "announcement"].includes(payload.adType)
  ) {
    errors.push("Ad type must be 'festive', 'company', or 'announcement'.");
  }
  if (
    payload.status !== undefined &&
    !["published", "draft"].includes(payload.status)
  ) {
    errors.push("Status must be 'published' or 'draft'.");
  }
  if (payload.revenueAmount !== undefined) {
    const rev = Number(payload.revenueAmount);
    if (!Number.isFinite(rev) || rev < 0) {
      errors.push("Revenue amount must be a valid non-negative number.");
    }
  }
  if (payload.targetUrl !== undefined && String(payload.targetUrl).trim()) {
    const target = String(payload.targetUrl).trim();
    if (!target.startsWith("/") && !normalizeSafeUrl(target)) {
      errors.push("Target URL must start with /, http://, or https://.");
    }
  }

  if (errors.length > 0) {
    throw createHttpError(400, errors.join(" "));
  }
}

module.exports = { serializeAdRow, validateAdPayload };
