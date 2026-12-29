const { asyncHandler } = require("../middlewares/asyncHandler.middleware");

function createEventController({ store }) {
  return {
    list: asyncHandler(async (req, res) => {
      const events = await store.listEvents({
        status: req.query.status || "all",
        search: req.query.search || "",
        category: req.query.category || "",
        featured: req.query.featured || "",
      });
      res.status(200).json({ events });
    }),

    getByIdOrSlug: asyncHandler(async (req, res) => {
      const event = await store.getEventByIdOrSlug(req.params.idOrSlug);
      if (!event) {
        return res.status(404).json({ error: "Event not found." });
      }
      return res.status(200).json({ event });
    }),

    create: asyncHandler(async (req, res) => {
      const event = await store.createEvent(req.body);
      res.status(201).json({ event });
    }),

    update: asyncHandler(async (req, res) => {
      const event = await store.updateEvent(req.params.idOrSlug, req.body);
      res.status(200).json({ event });
    }),

    remove: asyncHandler(async (req, res) => {
      const deleted = await store.deleteEvent(req.params.idOrSlug);
      res.status(200).json({ deleted });
    }),
  };
}

module.exports = { createEventController };
