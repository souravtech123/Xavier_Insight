const express = require("express");
const { createSettingsController } = require("../controllers/settings.controller");

function createSettingsRouter(deps) {
  const router = express.Router();
  const controller = createSettingsController(deps);

  router.get("/", controller.get);
  router.put("/", controller.update);
  router.patch("/", controller.update);

  return router;
}

module.exports = { createSettingsRouter };
