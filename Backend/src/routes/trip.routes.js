const express = require("express");
const { createTripController } = require("../controllers/trip.controller");

function createTripRouter(deps) {
  const router = express.Router();
  const controller = createTripController(deps);

  router.get("/", controller.list);
  router.post("/", controller.create);
  router.get("/:idOrSlug", controller.getByIdOrSlug);
  router.put("/:idOrSlug", controller.update);
  router.patch("/:idOrSlug", controller.update);
  router.delete("/:idOrSlug", controller.remove);

  return router;
}

module.exports = { createTripRouter };
