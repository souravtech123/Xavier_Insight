const express = require("express");
const { createAdController } = require("../controllers/ad.controller");

function createAdRouter(deps) {
  const router = express.Router();
  const controller = createAdController(deps);

  router.get("/", controller.list);
  router.post("/", controller.create);
  router.post("/:id/click", controller.trackClick);
  router.post("/:id/impression", controller.trackImpression);
  router.get("/:id", controller.getById);
  router.put("/:id", controller.update);
  router.patch("/:id", controller.update);
  router.delete("/:id", controller.remove);

  return router;
}

module.exports = { createAdRouter };
