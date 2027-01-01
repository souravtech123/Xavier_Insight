const fs = require("node:fs");
const { resolveUploadFile, saveBase64Upload } = require("../services/upload.service");

function createUploadController({ uploadsDir }) {
  return {
    serveUpload(req, res) {
      const { filePath, contentType } = resolveUploadFile(uploadsDir, req.originalUrl || req.url);
      res.setHeader("Content-Type", contentType);
      res.setHeader("Cache-Control", "public, max-age=86400");
      fs.createReadStream(filePath).pipe(res);
    },

    async uploadFile(req, res) {
      const uploaded = await saveBase64Upload(req.body, uploadsDir);
      res.status(201).json(uploaded);
    },
  };
}

module.exports = { createUploadController };
