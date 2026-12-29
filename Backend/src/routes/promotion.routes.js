const express = require("express");
const { createPromotionController } = require("../controllers/promotion.controller");

function createPromotionRouter(deps) {
  const router = express.Router();
  const controller = createPromotionController(deps);

  router.get("/", controller.list);
  router.post("/", controller.create);
  router.get("/:idOrSlug", controller.getByIdOrSlug);
  router.put("/:idOrSlug", controller.update);
  router.patch("/:idOrSlug", controller.update);
  router.delete("/:idOrSlug", controller.remove);

  return router;
}

module.exports = { createPromotionRouter };
