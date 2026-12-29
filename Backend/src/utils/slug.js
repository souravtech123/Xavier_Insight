function slugify(value, fallback = "trip") {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || fallback;
}

async function ensureUniqueSlugForTable(
  db,
  tableName,
  baseSlug,
  excludeId = null,
  fallback = "item"
) {
  let candidate = slugify(baseSlug, fallback);
  let counter = 2;
  while (true) {
    const res = excludeId
      ? await db.query(`SELECT id FROM ${tableName} WHERE slug = $1 AND id != $2`, [
          candidate,
          excludeId,
        ])
      : await db.query(`SELECT id FROM ${tableName} WHERE slug = $1`, [candidate]);
    if (res.rows.length === 0) return candidate;
    candidate = `${slugify(baseSlug, fallback)}-${counter}`;
    counter += 1;
  }
}

module.exports = { slugify, ensureUniqueSlugForTable };
