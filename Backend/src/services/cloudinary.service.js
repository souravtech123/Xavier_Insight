const crypto = require("node:crypto");
const { createHttpError } = require("../utils/errors");

/**
 * Returns true when all required Cloudinary credentials are configured.
 */
function isCloudinaryConfigured(config) {
  return Boolean(
    config &&
      typeof config.cloudName === "string" &&
      config.cloudName.trim() &&
      typeof config.apiKey === "string" &&
      config.apiKey.trim() &&
      typeof config.apiSecret === "string" &&
      config.apiSecret.trim()
  );
}

/**
 * Computes Cloudinary SHA-1 upload signature for signed REST API uploads.
 */
function buildCloudinarySignature(params, apiSecret) {
  const toSign = Object.keys(params)
    .filter((key) => params[key] !== undefined && params[key] !== null && params[key] !== "")
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join("&");

  return crypto
    .createHash("sha1")
    .update(`${toSign}${apiSecret}`)
    .digest("hex");
}

/**
 * Uploads a base64 dataUrl (image, SVG, or PDF) to Cloudinary using the signed Upload API.
 */
async function uploadDataUrlToCloudinary({
  dataUrl,
  publicId,
  config,
  fetchImpl = globalThis.fetch,
}) {
  if (!isCloudinaryConfigured(config)) {
    throw createHttpError(500, "Cloudinary credentials are not configured.");
  }
  if (typeof fetchImpl !== "function") {
    throw createHttpError(500, "Fetch API is unavailable for Cloudinary upload.");
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const folder = typeof config.folder === "string" ? config.folder.trim() : "";

  const signParams = {
    folder,
    public_id: publicId,
    timestamp,
  };
  const signature = buildCloudinarySignature(signParams, config.apiSecret.trim());

  const form = new FormData();
  form.append("file", dataUrl);
  form.append("api_key", config.apiKey.trim());
  form.append("timestamp", String(timestamp));
  form.append("signature", signature);
  if (publicId) {
    form.append("public_id", publicId);
  }
  if (folder) {
    form.append("folder", folder);
  }

  const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(
    config.cloudName.trim()
  )}/auto/upload`;

  let response;
  try {
    response = await fetchImpl(endpoint, {
      method: "POST",
      body: form,
    });
  } catch (err) {
    throw createHttpError(
      502,
      `Cloudinary upload request failed: ${err instanceof Error ? err.message : "Network error"}`
    );
  }

  const payload = await response.json().catch(() => ({}));
  if (!response.ok || !payload.secure_url) {
    const message =
      (payload && payload.error && payload.error.message) ||
      `Cloudinary upload failed with status ${response.status}.`;
    throw createHttpError(502, message);
  }

  return {
    url: payload.secure_url,
    publicId: payload.public_id,
    resourceType: payload.resource_type,
    format: payload.format,
  };
}

module.exports = {
  isCloudinaryConfigured,
  buildCloudinarySignature,
  uploadDataUrlToCloudinary,
};
