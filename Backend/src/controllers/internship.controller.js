const { asyncHandler } = require("../middlewares/asyncHandler.middleware");

function createInternshipController({ store }) {
  return {
    list: asyncHandler(async (req, res) => {
      const internships = await store.listInternships({
        status: req.query.status || "all",
        search: req.query.search || "",
        opportunityType: req.query.opportunityType || "",
        workMode: req.query.workMode || "",
        featured: req.query.featured || "",
      });
      res.status(200).json({ internships });
    }),

    getByIdOrSlug: asyncHandler(async (req, res) => {
      const internship = await store.getInternshipByIdOrSlug(req.params.idOrSlug);
      if (!internship) {
        return res.status(404).json({ error: "Internship / job opportunity not found." });
      }
      return res.status(200).json({ internship });
    }),

    create: asyncHandler(async (req, res) => {
      const internship = await store.createInternship(req.body);
      res.status(201).json({ internship });
    }),

    update: asyncHandler(async (req, res) => {
      const internship = await store.updateInternship(req.params.idOrSlug, req.body);
      res.status(200).json({ internship });
    }),

    remove: asyncHandler(async (req, res) => {
      const deleted = await store.deleteInternship(req.params.idOrSlug);
      res.status(200).json({ deleted });
    }),
  };
}

module.exports = { createInternshipController };
