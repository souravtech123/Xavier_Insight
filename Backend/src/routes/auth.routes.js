const express = require("express");
const { createAuthController } = require("../controllers/auth.controller");

function createAuthRouter(deps) {
  const router = express.Router();
  const controller = createAuthController(deps);

  router.post("/register", controller.register);
  router.post("/login", controller.login);
  router.get("/me", controller.me);
  router.get("/customers", controller.listCustomers);

  return router;
}

module.exports = { createAuthRouter };
