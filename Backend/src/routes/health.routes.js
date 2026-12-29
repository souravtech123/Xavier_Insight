const express = require("express");
const { createHealthController } = require("../controllers/health.controller");

function createHealthRouter() {
  const router = express.Router();
  const controller = createHealthController();
  router.get("/", controller.check);
  return router;
}

module.exports = { createHealthRouter };
