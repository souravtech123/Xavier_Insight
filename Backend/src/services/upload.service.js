const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { DATA_URL_EXT, MIME_TYPES, MAX_UPLOAD_BYTES } = require("../config/constants");
const { env } = require("../config/env");
const { createHttpError } = require("../utils/errors");
const {
  isCloudinaryConfigured,
  uploadDataUrlToCloudinary,
} = require("./cloudinary.service");

function resolveUploadFile(uploadsDir, urlPath) {
  const relPath = decodeURIComponent(urlPath.replace(/^\/uploads\/?/, ""));
  if (!relPath || relPath.includes("\0")) {
    throw createHttpError(400, "Invalid file path.");
  }

  const resolvedBase = path.resolve(uploadsDir);
  const resolvedTarget = path.resolve(resolvedBase, relPath);

  if (
    resolvedTarget !== resolvedBase &&
    !resolvedTarget.startsWith(`${resolvedBase}${path.sep}`)
  ) {
    throw createHttpError(403, "Access denied.");
  }

  if (!fs.existsSync(resolvedTarget) || fs.statSync(resolvedTarget).isDirectory()) {
    throw createHttpError(404, "Image not found.");
  }

  const ext = path.extname(resolvedTarget).toLowerCase();
  const contentType = MIME_TYPES[ext] || "application/octet-stream";

  return { filePath: resolvedTarget, contentType };
}

function parseBase64Upload(body) {
  if (!body || typeof body.dataUrl !== "string") {
    throw createHttpError(400, "Image dataUrl is required.");
  }

  const match = body.dataUrl.match(/^data:([a-zA-Z0-9+.-]+\/[a-zA-Z0-9+.-]+);base64,(.+)$/);
  if (!match) {
    throw createHttpError(
      400,
      "Unsupported file format. Please upload PNG, JPG, WEBP, GIF, SVG, or PDF."
    );
  }

  const mime = match[1].toLowerCase();
  const ext = DATA_URL_EXT[mime];
  if (!ext) {
    throw createHttpError(400, `Unsupported file MIME type: ${mime}`);
  }

  const buffer = Buffer.from(match[2], "base64");
  if (buffer.length === 0) {
    throw createHttpError(400, "Uploaded image is empty.");
  }
  if (buffer.length > MAX_UPLOAD_BYTES) {
    throw createHttpError(413, "Image exceeds 8MB limit.");
  }

  const baseName =
    String(body.filename || "trip-image")
      .replace(/\.[^/.]+$/, "")
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "trip";

  const stem = `${Date.now()}-${crypto.randomBytes(4).toString("hex")}-${baseName}`;
  const uniqueName = `${stem}${ext}`;

  return {
    dataUrl: body.dataUrl,
    buffer,
    stem,
    uniqueName,
  };
}

/**
 * Saves an uploaded base64 file to Cloudinary when configured, or falls back to local disk.
 */
async function saveBase64Upload(body, uploadsDir, options = {}) {
  const { dataUrl, buffer, stem, uniqueName } = parseBase64Upload(body);
  const cloudinaryConfig = options.cloudinaryConfig || env.cloudinary;

  if (isCloudinaryConfigured(cloudinaryConfig)) {
    const uploaded = await uploadDataUrlToCloudinary({
      dataUrl,
      publicId: stem,
      config: cloudinaryConfig,
      fetchImpl: options.fetchImpl,
    });
    return {
      filename: uniqueName,
      url: uploaded.url,
      publicId: uploaded.publicId,
      provider: "cloudinary",
    };
  }

  fs.mkdirSync(uploadsDir, { recursive: true });
  fs.writeFileSync(path.join(uploadsDir, uniqueName), buffer);

  return {
    filename: uniqueName,
    url: `/uploads/${uniqueName}`,
    provider: "local",
  };
}

module.exports = { resolveUploadFile, saveBase64Upload };
