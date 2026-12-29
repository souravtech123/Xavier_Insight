const { createHttpError } = require("../utils/errors");
const { parseJsonArray } = require("../utils/normalize");

function serializeEventRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    shortDescription: row.short_description,
    description: row.description,
    venue: row.venue,
    eventDate: row.event_date || "",
    eventTime: row.event_time || "",
    dressCode: row.dress_code || "",
    price: Number(row.price),
    totalSpots: Number(row.total_spots),
    availableSpots: Number(row.available_spots),
    category: row.category,
    highlights: parseJsonArray(row.highlights),
    schedule: parseJsonArray(row.schedule),
    perks: parseJsonArray(row.perks),
    images: parseJsonArray(row.images),
    status: row.status,
    featured: Boolean(row.featured),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function validateEventPayload(payload, { isUpdate = false } = {}) {
  if (!payload || typeof payload !== "object") {
    throw createHttpError(400, "Invalid request body.");
  }

  const errors = [];
  const title = typeof payload.title === "string" ? payload.title.trim() : "";
  const shortDescription =
    typeof payload.shortDescription === "string" ? payload.shortDescription.trim() : "";
  const description =
    typeof payload.description === "string" ? payload.description.trim() : "";
  const venue = typeof payload.venue === "string" ? payload.venue.trim() : "";

  if (!isUpdate || payload.title !== undefined) {
    if (!title) errors.push("Title is required.");
  }
  if (!isUpdate || payload.shortDescription !== undefined) {
    if (!shortDescription) errors.push("Short description is required.");
  }
  if (!isUpdate || payload.description !== undefined) {
    if (!description) errors.push("Full description is required.");
  }
  if (!isUpdate || payload.venue !== undefined) {
    if (!venue) errors.push("Venue is required.");
  }

  if (!isUpdate || payload.price !== undefined) {
    const price = Number(payload.price);
    if (!Number.isFinite(price) || price < 0) {
      errors.push("Pass price must be a valid non-negative number.");
    }
  }

  if (payload.totalSpots !== undefined) {
    const totalSpots = Number(payload.totalSpots);
    if (!Number.isInteger(totalSpots) || totalSpots < 1) {
      errors.push("Total spots must be a positive integer.");
    }
  }

  if (payload.availableSpots !== undefined) {
    const availableSpots = Number(payload.availableSpots);
    if (!Number.isInteger(availableSpots) || availableSpots < 0) {
      errors.push("Available spots must be a non-negative integer.");
    }
  }

  if (payload.status !== undefined && !["published", "draft"].includes(payload.status)) {
    errors.push("Status must be 'published' or 'draft'.");
  }

  if (errors.length > 0) {
    throw createHttpError(400, errors.join(" "));
  }
}

module.exports = { serializeEventRow, validateEventPayload };
