const { asyncHandler } = require("../middlewares/asyncHandler.middleware");

function createTripController({ store }) {
  return {
    list: asyncHandler(async (req, res) => {
      const trips = await store.listTrips({
        status: req.query.status || "all",
        search: req.query.search || "",
        category: req.query.category || "",
        featured: req.query.featured || "",
      });
      res.status(200).json({ trips });
    }),

    getByIdOrSlug: asyncHandler(async (req, res) => {
      const trip = await store.getTripByIdOrSlug(req.params.idOrSlug);
      if (!trip) {
        return res.status(404).json({ error: "Trip not found." });
      }
      return res.status(200).json({ trip });
    }),

    create: asyncHandler(async (req, res) => {
      const trip = await store.createTrip(req.body);
      res.status(201).json({ trip });
    }),

    update: asyncHandler(async (req, res) => {
      const trip = await store.updateTrip(req.params.idOrSlug, req.body);
      res.status(200).json({ trip });
    }),

    remove: asyncHandler(async (req, res) => {
      const deleted = await store.deleteTrip(req.params.idOrSlug);
      res.status(200).json({ deleted });
    }),
  };
}

module.exports = { createTripController };
