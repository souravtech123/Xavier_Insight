const express = require("express");
const { createUploadController } = require("../controllers/upload.controller");
const { asyncHandler } = require("../middlewares/asyncHandler.middleware");

function createUploadRouter(deps) {
  const router = express.Router();
  const controller = createUploadController(deps);
  router.post("/", asyncHandler(controller.uploadFile));
  return router;
}

function createStaticUploadRouter(deps) {
  const router = express.Router();
  const controller = createUploadController(deps);
  router.get("/*filepath", controller.serveUpload);
  return router;
}

module.exports = { createUploadRouter, createStaticUploadRouter };
