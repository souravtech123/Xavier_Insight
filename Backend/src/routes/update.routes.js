const express = require("express");
const { createUpdateController } = require("../controllers/update.controller");

function createUpdateRouter(deps) {
  const router = express.Router();
  const controller = createUpdateController(deps);

  router.get("/", controller.list);
  router.post("/", controller.create);
  router.post("/:idOrSlug/view", controller.incrementViews);
  router.get("/:idOrSlug", controller.getByIdOrSlug);
  router.put("/:idOrSlug", controller.update);
  router.patch("/:idOrSlug", controller.update);
  router.delete("/:idOrSlug", controller.remove);

  return router;
}

module.exports = { createUpdateRouter };
