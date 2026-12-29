const { asyncHandler } = require("../middlewares/asyncHandler.middleware");

function createStatsController({ store }) {
  return {
    getOverview: asyncHandler(async (_req, res) => {
      const stats = await store.getStats();
      res.status(200).json({ stats });
    }),
  };
}

module.exports = { createStatsController };
