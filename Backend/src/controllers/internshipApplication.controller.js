const { asyncHandler } = require("../middlewares/asyncHandler.middleware");

function createInternshipApplicationController({ store }) {
  return {
    list: asyncHandler(async (req, res) => {
      const applications = await store.listInternshipApplications({
        internshipId: req.query.internshipId || "",
        status: req.query.status || "",
      });
      res.status(200).json({ applications });
    }),

    create: asyncHandler(async (req, res) => {
      const result = await store.createInternshipApplication(req.body);
      res.status(201).json(result);
    }),

    updateStatus: asyncHandler(async (req, res) => {
      const application = await store.updateInternshipApplicationStatus(
        req.params.id,
        req.body?.status
      );
      res.status(200).json({ application });
    }),

    remove: asyncHandler(async (req, res) => {
      const deleted = await store.deleteInternshipApplication(req.params.id);
      res.status(200).json({ deleted });
    }),
  };
}

module.exports = { createInternshipApplicationController };
