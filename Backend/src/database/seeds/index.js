const { seedTrips } = require("./trips.seed");
const { seedEvents } = require("./events.seed");
const { seedInternships } = require("./internships.seed");
const { seedPromotions } = require("./promotions.seed");
const { seedUpdates } = require("./updates.seed");
const { seedAds } = require("./ads.seed");
const { seedSettings } = require("./settings.seed");
const { seedAnalyticsVisits } = require("./analytics.seed");

async function runSeeds(db, services) {
  await seedTrips(db, services.trips);
  await seedEvents(db, services.events);
  await seedInternships(db, services.internships);
  await seedPromotions(db, services.promotions);
  await seedUpdates(db, services.updates);
  await seedAds(db, services.ads);
  await seedSettings(db, services.settings);
  await seedAnalyticsVisits(db);
}

module.exports = {
  runSeeds,
  seedTrips,
  seedEvents,
  seedInternships,
  seedPromotions,
  seedUpdates,
  seedAds,
  seedSettings,
  seedAnalyticsVisits,
};
