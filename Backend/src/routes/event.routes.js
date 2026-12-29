const express = require("express");
const { createEventController } = require("../controllers/event.controller");

function createEventRouter(deps) {
  const router = express.Router();
  const controller = createEventController(deps);

  router.get("/", controller.list);
  router.post("/", controller.create);
  router.get("/:idOrSlug", controller.getByIdOrSlug);
  router.put("/:idOrSlug", controller.update);
  router.patch("/:idOrSlug", controller.update);
  router.delete("/:idOrSlug", controller.remove);

  return router;
}

module.exports = { createEventRouter };
