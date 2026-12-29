const express = require("express");
const { createInternshipController } = require("../controllers/internship.controller");

function createInternshipRouter(deps) {
  const router = express.Router();
  const controller = createInternshipController(deps);

  router.get("/", controller.list);
  router.post("/", controller.create);
  router.get("/:idOrSlug", controller.getByIdOrSlug);
  router.put("/:idOrSlug", controller.update);
  router.patch("/:idOrSlug", controller.update);
  router.delete("/:idOrSlug", controller.remove);

  return router;
}

module.exports = { createInternshipRouter };
