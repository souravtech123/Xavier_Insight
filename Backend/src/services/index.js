const { createTripService } = require("./trip.service");
const { createBookingService } = require("./booking.service");
const { createEventService } = require("./event.service");
const { createRegistrationService } = require("./registration.service");
const { createInternshipService } = require("./internship.service");
const {
  createInternshipApplicationService,
} = require("./internshipApplication.service");
const { createPromotionService } = require("./promotion.service");
const { createPromotionBookingService } = require("./promotionBooking.service");
const { createUpdateService } = require("./update.service");
const { createAuthService } = require("./auth.service");
const { createAdService } = require("./ad.service");
const { createSettingsService } = require("./settings.service");
const { createAnalyticsService } = require("./analytics.service");
const { createStatsService } = require("./stats.service");

function createServices(db) {
  const trips = createTripService(db);
  const bookings = createBookingService(db, trips);
  const events = createEventService(db);
  const registrations = createRegistrationService(db, events);
  const internships = createInternshipService(db);
  const internshipApplications = createInternshipApplicationService(db, internships);
  const promotions = createPromotionService(db);
  const promotionBookings = createPromotionBookingService(db, promotions);
  const updates = createUpdateService(db);
  const auth = createAuthService(db);
  const ads = createAdService(db);
  const settings = createSettingsService(db);
  const analytics = createAnalyticsService(db);
  const stats = createStatsService(db);

  return {
    trips,
    bookings,
    events,
    registrations,
    internships,
    internshipApplications,
    promotions,
    promotionBookings,
    updates,
    auth,
    ads,
    settings,
    analytics,
    stats,
  };
}

module.exports = { createServices };
