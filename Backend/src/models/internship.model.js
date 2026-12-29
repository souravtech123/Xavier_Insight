const { createHttpError } = require("../utils/errors");
const { parseJsonArray } = require("../utils/normalize");

function serializeInternshipRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    companyName: row.company_name,
    shortDescription: row.short_description,
    description: row.description,
    opportunityType: row.opportunity_type || "Internship",
    workMode: row.work_mode || "Hybrid",
    location: row.location || "Mumbai",
    stipend: row.stipend || "Unpaid / Certificate",
    duration: row.duration || "3 Months",
    applyDeadline: row.apply_deadline || "",
    totalOpenings: Number(row.total_openings),
    availableOpenings: Number(row.available_openings),
    skills: parseJsonArray(row.skills),
    perks: parseJsonArray(row.perks),
    images: parseJsonArray(row.images),
    status: row.status,
    featured: Boolean(row.featured),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function validateInternshipPayload(payload, { isUpdate = false } = {}) {
  if (!payload || typeof payload !== "object") {
    throw createHttpError(400, "Invalid request body.");
  }

  const errors = [];
  const title = typeof payload.title === "string" ? payload.title.trim() : "";
  const companyName =
    typeof payload.companyName === "string" ? payload.companyName.trim() : "";
  const shortDescription =
    typeof payload.shortDescription === "string" ? payload.shortDescription.trim() : "";
  const description =
    typeof payload.description === "string" ? payload.description.trim() : "";

  if (!isUpdate || payload.title !== undefined) {
    if (!title) errors.push("Role / title is required.");
  }
  if (!isUpdate || payload.companyName !== undefined) {
    if (!companyName) errors.push("Company or organization name is required.");
  }
  if (!isUpdate || payload.shortDescription !== undefined) {
    if (!shortDescription) errors.push("Short description is required.");
  }
  if (!isUpdate || payload.description !== undefined) {
    if (!description) errors.push("Full description is required.");
  }

  if (payload.totalOpenings !== undefined) {
    const totalOpenings = Number(payload.totalOpenings);
    if (!Number.isInteger(totalOpenings) || totalOpenings < 1) {
      errors.push("Total openings must be a positive integer.");
    }
  }

  if (payload.availableOpenings !== undefined) {
    const availableOpenings = Number(payload.availableOpenings);
    if (!Number.isInteger(availableOpenings) || availableOpenings < 0) {
      errors.push("Available openings must be a non-negative integer.");
    }
  }

  if (payload.status !== undefined && !["published", "draft"].includes(payload.status)) {
    errors.push("Status must be 'published' or 'draft'.");
  }

  if (errors.length > 0) {
    throw createHttpError(400, errors.join(" "));
  }
}

module.exports = { serializeInternshipRow, validateInternshipPayload };
