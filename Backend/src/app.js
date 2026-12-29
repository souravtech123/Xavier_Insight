const fs = require("node:fs");
const express = require("express");
const cors = require("cors");
const { env } = require("./config/env");
const { errorMiddleware } = require("./middlewares/error.middleware");
const { createApiRouter } = require("./routes");
const { createStaticUploadRouter } = require("./routes/upload.routes");

function createApp({ store, uploadsDir }) {
  fs.mkdirSync(uploadsDir, { recursive: true });

  const app = express();

  const corsOrigin =
    env.corsOrigin === "*"
      ? "*"
      : env.corsOrigin.split(",").map((o) => o.trim()).filter(Boolean);

  app.use(
    cors({
      origin: corsOrigin,
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization"],
    })
  );

  app.use(express.json({ limit: "12mb" }));

  app.use("/uploads", createStaticUploadRouter({ uploadsDir }));

  app.use("/api", (_req, res, next) => {
    res.setHeader("Cache-Control", "no-store");
    next();
  });

  app.use("/api", createApiRouter({ store, uploadsDir }));

  app.use((_req, res) => {
    res.status(404).json({ error: "Route not found." });
  });

  app.use(errorMiddleware);

  return app;
}

module.exports = { createApp };
