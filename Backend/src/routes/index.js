const express = require("express");
const { createHealthRouter } = require("./health.routes");
const { createStatsRouter } = require("./stats.routes");
const { createUploadRouter } = require("./upload.routes");
const { createTripRouter } = require("./trip.routes");
const { createBookingRouter } = require("./booking.routes");
const { createEventRouter } = require("./event.routes");
const { createRegistrationRouter } = require("./registration.routes");
const { createInternshipRouter } = require("./internship.routes");
const {
  createInternshipApplicationRouter,
} = require("./internshipApplication.routes");
const { createPromotionRouter } = require("./promotion.routes");
const {
  createPromotionBookingRouter,
  createPromotionPartnerRouter,
} = require("./promotionBooking.routes");
const { createUpdateRouter } = require("./update.routes");
const { createAuthRouter } = require("./auth.routes");
const { createAdRouter } = require("./ad.routes");
const { createSettingsRouter } = require("./settings.routes");
const { createAnalyticsRouter } = require("./analytics.routes");

function createApiRouter(deps) {
  const apiRouter = express.Router();

  apiRouter.use("/health", createHealthRouter(deps));
  apiRouter.use("/stats", createStatsRouter(deps));
  apiRouter.use("/uploads", createUploadRouter(deps));
  apiRouter.use("/trips", createTripRouter(deps));
  apiRouter.use("/bookings", createBookingRouter(deps));
  apiRouter.use("/events", createEventRouter(deps));
  apiRouter.use("/registrations", createRegistrationRouter(deps));
  apiRouter.use("/internships", createInternshipRouter(deps));
  apiRouter.use("/internship-applications", createInternshipApplicationRouter(deps));
  apiRouter.use("/promotions", createPromotionRouter(deps));
  apiRouter.use("/promotion-bookings", createPromotionBookingRouter(deps));
  apiRouter.use("/promotion-partners", createPromotionPartnerRouter(deps));
  apiRouter.use("/updates", createUpdateRouter(deps));
  apiRouter.use("/auth", createAuthRouter(deps));
  apiRouter.use("/ads", createAdRouter(deps));
  apiRouter.use("/settings", createSettingsRouter(deps));
  apiRouter.use("/analytics", createAnalyticsRouter(deps));

  return apiRouter;
}

module.exports = { createApiRouter };
