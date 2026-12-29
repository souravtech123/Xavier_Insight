const express = require("express");
const {
  createPromotionBookingController,
} = require("../controllers/promotionBooking.controller");

function createPromotionBookingRouter(deps) {
  const router = express.Router();
  const controller = createPromotionBookingController(deps);

  router.get("/", controller.list);
  router.post("/", controller.create);
  router.patch("/:id", controller.updateStatus);
  router.put("/:id", controller.updateStatus);
  router.delete("/:id", controller.remove);

  return router;
}

function createPromotionPartnerRouter(deps) {
  const router = express.Router();
  const controller = createPromotionBookingController(deps);
  router.get("/", controller.listPublicPartners);
  return router;
}

module.exports = { createPromotionBookingRouter, createPromotionPartnerRouter };
