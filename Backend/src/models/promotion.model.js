const { createHttpError } = require("../utils/errors");
const { parseJsonArray } = require("../utils/normalize");

function serializePromotionRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    shortDescription: row.short_description,
    description: row.description,
    channel: row.channel,
    placement: row.placement,
    duration: row.duration,
    estimatedReach: row.estimated_reach || "",
    price: Number(row.price),
    totalSlots: Number(row.total_slots),
    availableSlots: Number(row.available_slots),
    deliverables: parseJsonArray(row.deliverables),
    guidelines: parseJsonArray(row.guidelines),
    images: parseJsonArray(row.images),
    status: row.status,
    featured: Boolean(row.featured),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function validatePromotionPayload(payload, { isUpdate = false } = {}) {
  if (!payload || typeof payload !== "object") {
    throw createHttpError(400, "Invalid request body.");
  }

  const errors = [];
  const title = typeof payload.title === "string" ? payload.title.trim() : "";
  const shortDescription =
    typeof payload.shortDescription === "string" ? payload.shortDescription.trim() : "";
  const description =
    typeof payload.description === "string" ? payload.description.trim() : "";
  const placement =
    typeof payload.placement === "string" ? payload.placement.trim() : "";
  const duration =
    typeof payload.duration === "string" ? payload.duration.trim() : "";

  if (!isUpdate || payload.title !== undefined) {
    if (!title) errors.push("Title is required.");
  }
  if (!isUpdate || payload.shortDescription !== undefined) {
    if (!shortDescription) errors.push("Short description is required.");
  }
  if (!isUpdate || payload.description !== undefined) {
    if (!description) errors.push("Full description is required.");
  }
  if (!isUpdate || payload.placement !== undefined) {
    if (!placement) errors.push("Placement format is required.");
  }
  if (!isUpdate || payload.duration !== undefined) {
    if (!duration) errors.push("Campaign duration is required.");
  }

  if (!isUpdate || payload.price !== undefined) {
    const price = Number(payload.price);
    if (!Number.isFinite(price) || price < 0) {
      errors.push("Promotion price must be a valid non-negative number.");
    }
  }

  if (payload.totalSlots !== undefined) {
    const totalSlots = Number(payload.totalSlots);
    if (!Number.isInteger(totalSlots) || totalSlots < 1) {
      errors.push("Total slots must be a positive integer.");
    }
  }

  if (payload.availableSlots !== undefined) {
    const availableSlots = Number(payload.availableSlots);
    if (!Number.isInteger(availableSlots) || availableSlots < 0) {
      errors.push("Available slots must be a non-negative integer.");
    }
  }

  if (payload.status !== undefined && !["published", "draft"].includes(payload.status)) {
    errors.push("Status must be 'published' or 'draft'.");
  }

  if (errors.length > 0) {
    throw createHttpError(400, errors.join(" "));
  }
}

module.exports = { serializePromotionRow, validatePromotionPayload };
