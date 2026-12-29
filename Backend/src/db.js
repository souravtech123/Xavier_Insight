const { openDatabasePool } = require("./config/database");
const { createServices } = require("./services");
const { runSeeds } = require("./database/seeds");
const { createHttpError } = require("./utils/errors");
const { slugify } = require("./utils/slug");

async function createDatabase(options = {}) {
  const { seed = true, pool: providedPool, connectionString, ssl } = options;
  const db = await openDatabasePool({ pool: providedPool, connectionString, ssl });
  const services = createServices(db);

  if (seed) {
    await runSeeds(db, services);
  }

  return {
    db,
    ...services.trips,
    ...services.bookings,
    ...services.events,
    ...services.registrations,
    ...services.internships,
    ...services.internshipApplications,
    ...services.promotions,
    ...services.promotionBookings,
    ...services.updates,
    ...services.auth,
    ...services.ads,
    ...services.settings,
    ...services.analytics,
    ...services.stats,
    async close() {
      if (typeof db.end === "function") {
        await db.end();
      }
    },
  };
}

module.exports = { createDatabase, createHttpError, slugify };
