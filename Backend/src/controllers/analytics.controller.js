const { asyncHandler } = require("../middlewares/asyncHandler.middleware");

function createAnalyticsController({ store }) {
  return {
    recordVisit: asyncHandler(async (req, res) => {
      const result = await store.recordPageVisit(req.body, {
        userAgent: req.headers["user-agent"] || "",
      });
      res.status(201).json(result);
    }),

    getOverview: asyncHandler(async (req, res) => {
      const days = Number(req.query.days) || 30;
      const analytics = await store.getAnalyticsOverview({ days });
      res.status(200).json({ analytics });
    }),
  };
}

module.exports = { createAnalyticsController };
