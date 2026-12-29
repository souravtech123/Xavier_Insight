const { asyncHandler } = require("../middlewares/asyncHandler.middleware");

function createPromotionController({ store }) {
  return {
    list: asyncHandler(async (req, res) => {
      const promotions = await store.listPromotions({
        status: req.query.status || "all",
        search: req.query.search || "",
        channel: req.query.channel || "",
        featured: req.query.featured || "",
        availableOnly: req.query.availableOnly || "",
      });
      res.status(200).json({ promotions });
    }),

    getByIdOrSlug: asyncHandler(async (req, res) => {
      const promotion = await store.getPromotionByIdOrSlug(req.params.idOrSlug);
      if (!promotion) {
        return res.status(404).json({ error: "Paid promotion package not found." });
      }
      return res.status(200).json({ promotion });
    }),

    create: asyncHandler(async (req, res) => {
      const promotion = await store.createPromotion(req.body);
      res.status(201).json({ promotion });
    }),

    update: asyncHandler(async (req, res) => {
      const promotion = await store.updatePromotion(req.params.idOrSlug, req.body);
      res.status(200).json({ promotion });
    }),

    remove: asyncHandler(async (req, res) => {
      const deleted = await store.deletePromotion(req.params.idOrSlug);
      res.status(200).json({ deleted });
    }),
  };
}

module.exports = { createPromotionController };
