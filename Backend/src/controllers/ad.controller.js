const { asyncHandler } = require("../middlewares/asyncHandler.middleware");

function createAdController({ store }) {
  return {
    list: asyncHandler(async (req, res) => {
      const ads = await store.listAds({
        status: req.query.status || "all",
        adType: req.query.adType || "",
        placement: req.query.placement || "",
      });
      res.status(200).json({ ads });
    }),

    getById: asyncHandler(async (req, res) => {
      const ad = await store.getAdById(req.params.id);
      if (!ad) {
        return res.status(404).json({ error: "Ad not found." });
      }
      return res.status(200).json({ ad });
    }),

    create: asyncHandler(async (req, res) => {
      const ad = await store.createAd(req.body);
      res.status(201).json({ ad });
    }),

    update: asyncHandler(async (req, res) => {
      const ad = await store.updateAd(req.params.id, req.body);
      res.status(200).json({ ad });
    }),

    remove: asyncHandler(async (req, res) => {
      const deleted = await store.deleteAd(req.params.id);
      res.status(200).json({ deleted });
    }),

    trackClick: asyncHandler(async (req, res) => {
      const ad = await store.trackAdClick(req.params.id);
      res.status(200).json({ ad, clicks: ad.clicks });
    }),

    trackImpression: asyncHandler(async (req, res) => {
      const ad = await store.trackAdImpression(req.params.id);
      res.status(200).json({ ad, impressions: ad.impressions });
    }),
  };
}

module.exports = { createAdController };
