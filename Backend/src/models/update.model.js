const { createHttpError } = require("../utils/errors");
const { parseJsonArray, normalizeSafeUrl } = require("../utils/normalize");

function serializeUpdateRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    summary: row.summary,
    content: row.content,
    category: row.category,
    priority: row.priority,
    department: row.department || "All Departments",
    issuedBy: row.issued_by || "Xavier's Insight Desk",
    noticeDate: row.notice_date || "",
    expiryDate: row.expiry_date || "",
    attachmentUrl: row.attachment_url || "",
    attachmentLabel: row.attachment_label || "",
    images: parseJsonArray(row.images),
    pinned: Boolean(row.pinned),
    featured: Boolean(row.featured),
    status: row.status,
    views: Number(row.views || 0),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function validateUpdatePayload(payload, { isUpdate = false } = {}) {
  if (!payload || typeof payload !== "object") {
    throw createHttpError(400, "Invalid request body.");
  }

  const errors = [];
  const title = typeof payload.title === "string" ? payload.title.trim() : "";
  const summary = typeof payload.summary === "string" ? payload.summary.trim() : "";
  const content = typeof payload.content === "string" ? payload.content.trim() : "";

  if (!isUpdate || payload.title !== undefined) {
    if (!title) errors.push("Notice title is required.");
  }
  if (!isUpdate || payload.summary !== undefined) {
    if (!summary) errors.push("Short summary is required.");
  }
  if (!isUpdate || payload.content !== undefined) {
    if (!content) errors.push("Full notice content is required.");
  }
  if (
    payload.priority !== undefined &&
    !["normal", "important", "urgent"].includes(payload.priority)
  ) {
    errors.push("Priority must be 'normal', 'important', or 'urgent'.");
  }
  if (
    payload.status !== undefined &&
    !["published", "draft"].includes(payload.status)
  ) {
    errors.push("Status must be 'published' or 'draft'.");
  }
  if (payload.attachmentUrl !== undefined && String(payload.attachmentUrl).trim()) {
    if (!normalizeSafeUrl(payload.attachmentUrl)) {
      errors.push("Attachment URL must start with http://, https://, or /uploads/.");
    }
  }

  if (errors.length > 0) {
    throw createHttpError(400, errors.join(" "));
  }
}

module.exports = { serializeUpdateRow, validateUpdatePayload };
