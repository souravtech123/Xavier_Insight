const express = require("express");
const { createStatsController } = require("../controllers/stats.controller");

function createStatsRouter(deps) {
  const router = express.Router();
  const controller = createStatsController(deps);
  router.get("/", controller.getOverview);
  return router;
}

module.exports = { createStatsRouter };
