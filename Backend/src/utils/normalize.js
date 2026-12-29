function parseJsonArray(raw, fallback = []) {
  if (Array.isArray(raw)) return raw;
  if (typeof raw !== "string" || !raw.trim()) return fallback;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function normalizeStringArray(value) {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => (typeof item === "string" ? item.trim() : ""))
    .filter(Boolean);
}

function normalizeItinerary(value) {
  if (!Array.isArray(value)) return [];
  return value
    .map((item, idx) => {
      if (!item || typeof item !== "object") return null;
      const day = String(item.day || `Day ${idx + 1}`).trim();
      const title = String(item.title || "").trim();
      const details = String(item.details || "").trim();
      if (!title && !details) return null;
      return { day, title: title || day, details };
    })
    .filter(Boolean);
}

function normalizeSchedule(value) {
  if (!Array.isArray(value)) return [];
  return value
    .map((item, idx) => {
      if (!item || typeof item !== "object") return null;
      const time = String(item.time || `Slot ${idx + 1}`).trim();
      const title = String(item.title || "").trim();
      const details = String(item.details || "").trim();
      if (!title && !details) return null;
      return { time, title: title || time, details };
    })
    .filter(Boolean);
}

function normalizeSafeUrl(value) {
  const raw = String(value || "").trim();
  if (!raw) return "";
  if (raw.startsWith("/uploads/")) return raw;
  if (/^https?:\/\//i.test(raw)) return raw;
  return "";
}

module.exports = {
  parseJsonArray,
  normalizeStringArray,
  normalizeItinerary,
  normalizeSchedule,
  normalizeSafeUrl,
};
