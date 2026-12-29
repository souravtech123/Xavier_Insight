const express = require("express");
const { createBookingController } = require("../controllers/booking.controller");

function createBookingRouter(deps) {
  const router = express.Router();
  const controller = createBookingController(deps);

  router.get("/", controller.list);
  router.post("/", controller.create);
  router.patch("/:id", controller.updateStatus);
  router.put("/:id", controller.updateStatus);

  return router;
}

module.exports = { createBookingRouter };
