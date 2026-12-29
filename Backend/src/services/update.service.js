const { createHttpError } = require("../utils/errors");
const { ensureUniqueSlugForTable } = require("../utils/slug");
const { normalizeStringArray, normalizeSafeUrl } = require("../utils/normalize");
const { formatLocalDateKey } = require("../utils/analytics");
const { serializeUpdateRow, validateUpdatePayload } = require("../models/update.model");

function createUpdateService(db) {
  async function getUpdateByIdOrSlug(idOrSlug, client = db) {
    const key = String(idOrSlug || "").trim();
    if (!key) return null;
    const isNumericId = /^\d+$/.test(key);
    const res = isNumericId
      ? await client.query("SELECT * FROM updates WHERE id = $1", [Number(key)])
      : await client.query("SELECT * FROM updates WHERE slug = $1", [key]);
    return serializeUpdateRow(res.rows[0]);
  }

  async function createUpdate(payload) {
    validateUpdatePayload(payload, { isUpdate: false });
    const now = new Date().toISOString();
    const title = payload.title.trim();
    const slug = await ensureUniqueSlugForTable(
      db,
      "updates",
      payload.slug || title,
      null,
      "notice"
    );
    const noticeDate =
      typeof payload.noticeDate === "string" && payload.noticeDate.trim()
        ? payload.noticeDate.trim()
        : formatLocalDateKey();

    const res = await db.query(
      `
        INSERT INTO updates (
          slug, title, summary, content, category, priority, department,
          issued_by, notice_date, expiry_date, attachment_url, attachment_label,
          images, pinned, featured, status, views, created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19)
        RETURNING *
      `,
      [
        slug,
        title,
        payload.summary.trim(),
        payload.content.trim(),
        String(payload.category || "General").trim() || "General",
        ["normal", "important", "urgent"].includes(payload.priority)
          ? payload.priority
          : "normal",
        String(payload.department || "All Departments").trim() || "All Departments",
        String(payload.issuedBy || "Xavier's Insight Desk").trim() || "Xavier's Insight Desk",
        noticeDate,
        String(payload.expiryDate || "").trim(),
        normalizeSafeUrl(payload.attachmentUrl),
        String(payload.attachmentLabel || "").trim(),
        JSON.stringify(normalizeStringArray(payload.images)),
        payload.pinned ? 1 : 0,
        payload.featured ? 1 : 0,
        payload.status === "draft" ? "draft" : "published",
        Number.isInteger(Number(payload.views)) && Number(payload.views) >= 0
          ? Number(payload.views)
          : 0,
        now,
        now,
      ]
    );

    return serializeUpdateRow(res.rows[0]);
  }

  async function listUpdates({
    status = "all",
    search = "",
    category = "",
    priority = "",
    pinned = "",
    featured = "",
    limit = 0,
  } = {}) {
    const clauses = [];
    const params = [];

    if (status && status !== "all") {
      params.push(status);
      clauses.push(`status = $${params.length}`);
    }
    if (category && category !== "all" && category !== "All") {
      params.push(category);
      clauses.push(`LOWER(category) = LOWER($${params.length})`);
    }
    if (priority && priority !== "all" && priority !== "All") {
      params.push(priority);
      clauses.push(`LOWER(priority) = LOWER($${params.length})`);
    }
    if (pinned === "true" || pinned === true) {
      clauses.push("pinned = 1");
    }
    if (featured === "true" || featured === true) {
      clauses.push("featured = 1");
    }
    if (search && search.trim()) {
      const q = `%${search.trim().toLowerCase()}%`;
      params.push(q);
      const p = `$${params.length}`;
      clauses.push(
        `(LOWER(title) LIKE ${p} OR LOWER(summary) LIKE ${p} OR LOWER(content) LIKE ${p} OR LOWER(category) LIKE ${p} OR LOWER(department) LIKE ${p} OR LOWER(issued_by) LIKE ${p})`
      );
    }

    const whereSql = clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "";
    const numericLimit = Number(limit);
    let limitSql = "";
    if (Number.isInteger(numericLimit) && numericLimit > 0) {
      params.push(numericLimit);
      limitSql = `LIMIT $${params.length}`;
    }

    const res = await db.query(
      `
        SELECT * FROM updates
        ${whereSql}
        ORDER BY
          pinned DESC,
          CASE priority WHEN 'urgent' THEN 0 WHEN 'important' THEN 1 ELSE 2 END ASC,
          notice_date DESC,
          id DESC
        ${limitSql}
      `,
      params
    );

    return res.rows.map(serializeUpdateRow);
  }

  async function updateUpdate(idOrSlug, payload) {
    const existing = await getUpdateByIdOrSlug(idOrSlug);
    if (!existing) {
      throw createHttpError(404, "Update/notice not found.");
    }

    validateUpdatePayload(payload, { isUpdate: true });

    const nextTitle =
      payload.title !== undefined ? payload.title.trim() : existing.title;
    const nextSlug =
      payload.slug !== undefined && String(payload.slug).trim()
        ? await ensureUniqueSlugForTable(
            db,
            "updates",
            String(payload.slug),
            existing.id,
            "notice"
          )
        : existing.slug;
    const now = new Date().toISOString();

    const res = await db.query(
      `
        UPDATE updates SET
          slug = $1,
          title = $2,
          summary = $3,
          content = $4,
          category = $5,
          priority = $6,
          department = $7,
          issued_by = $8,
          notice_date = $9,
          expiry_date = $10,
          attachment_url = $11,
          attachment_label = $12,
          images = $13,
          pinned = $14,
          featured = $15,
          status = $16,
          updated_at = $17
        WHERE id = $18
        RETURNING *
      `,
      [
        nextSlug,
        nextTitle,
        payload.summary !== undefined ? payload.summary.trim() : existing.summary,
        payload.content !== undefined ? payload.content.trim() : existing.content,
        payload.category !== undefined
          ? String(payload.category).trim() || "General"
          : existing.category,
        payload.priority !== undefined ? payload.priority : existing.priority,
        payload.department !== undefined
          ? String(payload.department).trim() || "All Departments"
          : existing.department,
        payload.issuedBy !== undefined
          ? String(payload.issuedBy).trim() || "Xavier's Insight Desk"
          : existing.issuedBy,
        payload.noticeDate !== undefined
          ? String(payload.noticeDate).trim() || existing.noticeDate
          : existing.noticeDate,
        payload.expiryDate !== undefined
          ? String(payload.expiryDate).trim()
          : existing.expiryDate,
        payload.attachmentUrl !== undefined
          ? normalizeSafeUrl(payload.attachmentUrl)
          : existing.attachmentUrl,
        payload.attachmentLabel !== undefined
          ? String(payload.attachmentLabel).trim()
          : existing.attachmentLabel,
        JSON.stringify(
          payload.images !== undefined
            ? normalizeStringArray(payload.images)
            : existing.images
        ),
        payload.pinned !== undefined
          ? payload.pinned
            ? 1
            : 0
          : existing.pinned
            ? 1
            : 0,
        payload.featured !== undefined
          ? payload.featured
            ? 1
            : 0
          : existing.featured
            ? 1
            : 0,
        payload.status !== undefined ? payload.status : existing.status,
        now,
        existing.id,
      ]
    );

    return serializeUpdateRow(res.rows[0]);
  }

  async function deleteUpdate(idOrSlug) {
    const existing = await getUpdateByIdOrSlug(idOrSlug);
    if (!existing) {
      throw createHttpError(404, "Update/notice not found.");
    }
    await db.query("DELETE FROM updates WHERE id = $1", [existing.id]);
    return existing;
  }

  async function incrementUpdateViews(idOrSlug) {
    const existing = await getUpdateByIdOrSlug(idOrSlug);
    if (!existing) {
      throw createHttpError(404, "Update/notice not found.");
    }
    const res = await db.query(
      "UPDATE updates SET views = views + 1 WHERE id = $1 RETURNING *",
      [existing.id]
    );
    return serializeUpdateRow(res.rows[0]);
  }

  return {
    listUpdates,
    getUpdateByIdOrSlug,
    createUpdate,
    updateUpdate,
    deleteUpdate,
    incrementUpdateViews,
  };
}

module.exports = { createUpdateService };
