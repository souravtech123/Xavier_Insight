function formatLocalDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function detectDeviceType(userAgent = "") {
  const ua = String(userAgent || "").toLowerCase();
  if (!ua) return "desktop";
  if (/bot|crawler|spider|slurp|bingpreview|lighthouse/.test(ua)) return "bot";
  if (/ipad|tablet|playbook|silk|(android(?!.*mobile))/.test(ua)) return "tablet";
  if (/mobile|iphone|ipod|android|blackberry|iemobile|opera mini/.test(ua)) return "mobile";
  return "desktop";
}

function normalizeReferrerSource(referrer = "") {
  const raw = String(referrer || "").trim();
  if (!raw) return "Direct";
  try {
    const parsed = new URL(raw);
    const host = parsed.hostname.replace(/^www\./, "").toLowerCase();
    if (!host || host === "localhost" || host === "127.0.0.1") {
      return "Direct / Internal";
    }
    return host;
  } catch {
    return "Direct";
  }
}

module.exports = {
  formatLocalDateKey,
  detectDeviceType,
  normalizeReferrerSource,
};
