const fs = require("node:fs");
const path = require("node:path");

function loadEnvFile(envPath) {
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIndex = line.indexOf("=");
    if (eqIndex === -1) continue;
    const key = line.slice(0, eqIndex).trim();
    let val = line.slice(eqIndex + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (key && process.env[key] === undefined) {
      process.env[key] = val;
    }
  }
}

function parseCloudinaryUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== "string") {
    return { cloudName: "", apiKey: "", apiSecret: "" };
  }
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== "cloudinary:") {
      return { cloudName: "", apiKey: "", apiSecret: "" };
    }
    return {
      cloudName: decodeURIComponent(parsed.hostname || ""),
      apiKey: decodeURIComponent(parsed.username || ""),
      apiSecret: decodeURIComponent(parsed.password || ""),
    };
  } catch {
    return { cloudName: "", apiKey: "", apiSecret: "" };
  }
}

const backendRoot = path.resolve(__dirname, "..", "..");
const projectRoot = path.resolve(backendRoot, "..");

loadEnvFile(path.join(backendRoot, ".env"));

const parsedCloudinary = parseCloudinaryUrl(process.env.CLOUDINARY_URL);

const env = {
  backendRoot,
  projectRoot,
  port: Number(process.env.PORT) || 5000,
  databaseUrl:
    process.env.DATABASE_URL ||
    `postgresql://${process.env.PGUSER || "postgres"}:${encodeURIComponent(
      process.env.PGPASSWORD || "postgres"
    )}@${process.env.PGHOST || "localhost"}:${Number(process.env.PGPORT) || 5432}/${
      process.env.PGDATABASE || "xavier_insight"
    }`,
  pgSsl: process.env.PGSSL === "true" || process.env.PGSSL === "1",
  pgPoolMax: Number(process.env.PGPOOL_MAX) || 10,
  authSecret:
    process.env.AUTH_SECRET || "xaviers-insight-dev-secret-change-in-production",
  corsOrigin: process.env.CORS_ORIGIN || "*",
  uploadsDir: process.env.UPLOADS_DIR
    ? path.resolve(backendRoot, process.env.UPLOADS_DIR)
    : path.join(projectRoot, "uploads"),
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || parsedCloudinary.cloudName || "",
    apiKey: process.env.CLOUDINARY_API_KEY || parsedCloudinary.apiKey || "",
    apiSecret: process.env.CLOUDINARY_API_SECRET || parsedCloudinary.apiSecret || "",
    folder: process.env.CLOUDINARY_FOLDER || "xavier-insight",
  },
};

module.exports = { env, loadEnvFile, parseCloudinaryUrl };
