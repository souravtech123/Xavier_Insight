const { asyncHandler } = require("../middlewares/asyncHandler.middleware");

function createRegistrationController({ store }) {
  return {
    list: asyncHandler(async (req, res) => {
      const registrations = await store.listRegistrations({
        eventId: req.query.eventId || "",
        status: req.query.status || "",
      });
      res.status(200).json({ registrations });
    }),

    create: asyncHandler(async (req, res) => {
      const result = await store.createRegistration(req.body);
      res.status(201).json(result);
    }),

    updateStatus: asyncHandler(async (req, res) => {
      const registration = await store.updateRegistrationStatus(
        req.params.id,
        req.body?.status
      );
      res.status(200).json({ registration });
    }),
  };
}

module.exports = { createRegistrationController };
