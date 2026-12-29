const express = require("express");
const { createAnalyticsController } = require("../controllers/analytics.controller");

function createAnalyticsRouter(deps) {
  const router = express.Router();
  const controller = createAnalyticsController(deps);

  router.post("/visit", controller.recordVisit);
  router.get("/overview", controller.getOverview);

  return router;
}

module.exports = { createAnalyticsRouter };
