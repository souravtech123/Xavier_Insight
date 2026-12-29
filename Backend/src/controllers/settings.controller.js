const { asyncHandler } = require("../middlewares/asyncHandler.middleware");

function createSettingsController({ store }) {
  return {
    get: asyncHandler(async (_req, res) => {
      const settings = await store.getSettings();
      res.status(200).json({ settings });
    }),

    update: asyncHandler(async (req, res) => {
      const settings = await store.updateSettings(req.body);
      res.status(200).json({ settings });
    }),
  };
}

module.exports = { createSettingsController };
