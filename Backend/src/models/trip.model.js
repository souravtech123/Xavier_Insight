const { createHttpError } = require("../utils/errors");
const { parseJsonArray } = require("../utils/normalize");

function serializeTripRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    shortDescription: row.short_description,
    description: row.description,
    destination: row.destination,
    duration: row.duration,
    startDate: row.start_date || "",
    endDate: row.end_date || "",
    price: Number(row.price),
    totalSeats: Number(row.total_seats),
    availableSeats: Number(row.available_seats),
    category: row.category,
    highlights: parseJsonArray(row.highlights),
    itinerary: parseJsonArray(row.itinerary),
    inclusions: parseJsonArray(row.inclusions),
    images: parseJsonArray(row.images),
    status: row.status,
    featured: Boolean(row.featured),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function validateTripPayload(payload, { isUpdate = false } = {}) {
  if (!payload || typeof payload !== "object") {
    throw createHttpError(400, "Invalid request body.");
  }

  const errors = [];
  const title = typeof payload.title === "string" ? payload.title.trim() : "";
  const shortDescription =
    typeof payload.shortDescription === "string" ? payload.shortDescription.trim() : "";
  const description =
    typeof payload.description === "string" ? payload.description.trim() : "";
  const destination =
    typeof payload.destination === "string" ? payload.destination.trim() : "";
  const duration = typeof payload.duration === "string" ? payload.duration.trim() : "";

  if (!isUpdate || payload.title !== undefined) {
    if (!title) errors.push("Title is required.");
  }
  if (!isUpdate || payload.shortDescription !== undefined) {
    if (!shortDescription) errors.push("Short description is required.");
  }
  if (!isUpdate || payload.description !== undefined) {
    if (!description) errors.push("Full description is required.");
  }
  if (!isUpdate || payload.destination !== undefined) {
    if (!destination) errors.push("Destination is required.");
  }
  if (!isUpdate || payload.duration !== undefined) {
    if (!duration) errors.push("Duration is required.");
  }

  if (!isUpdate || payload.price !== undefined) {
    const price = Number(payload.price);
    if (!Number.isFinite(price) || price < 0) {
      errors.push("Price must be a valid non-negative number.");
    }
  }

  if (payload.totalSeats !== undefined) {
    const totalSeats = Number(payload.totalSeats);
    if (!Number.isInteger(totalSeats) || totalSeats < 1) {
      errors.push("Total seats must be a positive integer.");
    }
  }

  if (payload.availableSeats !== undefined) {
    const availableSeats = Number(payload.availableSeats);
    if (!Number.isInteger(availableSeats) || availableSeats < 0) {
      errors.push("Available seats must be a non-negative integer.");
    }
  }

  if (payload.status !== undefined && !["published", "draft"].includes(payload.status)) {
    errors.push("Status must be 'published' or 'draft'.");
  }

  if (errors.length > 0) {
    throw createHttpError(400, errors.join(" "));
  }
}

module.exports = { serializeTripRow, validateTripPayload };
