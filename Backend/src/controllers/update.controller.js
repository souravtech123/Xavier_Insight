const { asyncHandler } = require("../middlewares/asyncHandler.middleware");

function createUpdateController({ store }) {
  return {
    list: asyncHandler(async (req, res) => {
      const updates = await store.listUpdates({
        status: req.query.status || "all",
        search: req.query.search || "",
        category: req.query.category || "",
        priority: req.query.priority || "",
        pinned: req.query.pinned || "",
        featured: req.query.featured || "",
        limit: req.query.limit || 0,
      });
      res.status(200).json({ updates });
    }),

    getByIdOrSlug: asyncHandler(async (req, res) => {
      const update = await store.getUpdateByIdOrSlug(req.params.idOrSlug);
      if (!update) {
        return res.status(404).json({ error: "Update/notice not found." });
      }
      return res.status(200).json({ update });
    }),

    create: asyncHandler(async (req, res) => {
      const update = await store.createUpdate(req.body);
      res.status(201).json({ update });
    }),

    update: asyncHandler(async (req, res) => {
      const update = await store.updateUpdate(req.params.idOrSlug, req.body);
      res.status(200).json({ update });
    }),

    remove: asyncHandler(async (req, res) => {
      const deleted = await store.deleteUpdate(req.params.idOrSlug);
      res.status(200).json({ deleted });
    }),

    incrementViews: asyncHandler(async (req, res) => {
      const update = await store.incrementUpdateViews(req.params.idOrSlug);
      res.status(200).json({ update, views: update.views });
    }),
  };
}

module.exports = { createUpdateController };
