const express = require("express");
const { createRegistrationController } = require("../controllers/registration.controller");

function createRegistrationRouter(deps) {
  const router = express.Router();
  const controller = createRegistrationController(deps);

  router.get("/", controller.list);
  router.post("/", controller.create);
  router.patch("/:id", controller.updateStatus);
  router.put("/:id", controller.updateStatus);

  return router;
}

module.exports = { createRegistrationRouter };
