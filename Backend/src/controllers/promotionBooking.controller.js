const { asyncHandler } = require("../middlewares/asyncHandler.middleware");

function createPromotionBookingController({ store }) {
  return {
    listPublicPartners: asyncHandler(async (_req, res) => {
      const partners = await store.listPublicPromotionPartners();
      res.status(200).json({ partners });
    }),

    list: asyncHandler(async (req, res) => {
      const promotionBookings = await store.listPromotionBookings({
        promotionId: req.query.promotionId || "",
        status: req.query.status || "",
      });
      res.status(200).json({ promotionBookings });
    }),

    create: asyncHandler(async (req, res) => {
      const result = await store.createPromotionBooking(req.body);
      res.status(201).json(result);
    }),

    updateStatus: asyncHandler(async (req, res) => {
      const promotionBooking = await store.updatePromotionBookingStatus(
        req.params.id,
        {
          status: req.body?.status,
          adminNotes: req.body?.adminNotes,
          totalAmount: req.body?.totalAmount,
        }
      );
      res.status(200).json({ promotionBooking });
    }),

    remove: asyncHandler(async (req, res) => {
      const deleted = await store.deletePromotionBooking(req.params.id);
      res.status(200).json({ deleted });
    }),
  };
}

module.exports = { createPromotionBookingController };
