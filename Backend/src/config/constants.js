const MIME_TYPES = {
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".pdf": "application/pdf",
  ".json": "application/json",
};

const DATA_URL_EXT = {
  "image/png": ".png",
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/svg+xml": ".svg",
  "application/pdf": ".pdf",
};

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

const MAX_JSON_BODY_BYTES = 12 * 1024 * 1024;
const MAX_ANALYTICS_BODY_BYTES = 64 * 1024;
const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;

module.exports = {
  MIME_TYPES,
  DATA_URL_EXT,
  CORS_HEADERS,
  MAX_JSON_BODY_BYTES,
  MAX_ANALYTICS_BODY_BYTES,
  MAX_UPLOAD_BYTES,
};
