const express = require("express");
const {
  createInternshipApplicationController,
} = require("../controllers/internshipApplication.controller");

function createInternshipApplicationRouter(deps) {
  const router = express.Router();
  const controller = createInternshipApplicationController(deps);

  router.get("/", controller.list);
  router.post("/", controller.create);
  router.patch("/:id", controller.updateStatus);
  router.put("/:id", controller.updateStatus);
  router.delete("/:id", controller.remove);

  return router;
}

module.exports = { createInternshipApplicationRouter };
