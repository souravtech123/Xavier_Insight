const { asyncHandler } = require("../middlewares/asyncHandler.middleware");

function createBookingController({ store }) {
  return {
    list: asyncHandler(async (req, res) => {
      const bookings = await store.listBookings({
        tripId: req.query.tripId || "",
        status: req.query.status || "",
      });
      res.status(200).json({ bookings });
    }),

    create: asyncHandler(async (req, res) => {
      const result = await store.createBooking(req.body);
      res.status(201).json(result);
    }),

    updateStatus: asyncHandler(async (req, res) => {
      const booking = await store.updateBookingStatus(req.params.id, req.body?.status);
      res.status(200).json({ booking });
    }),
  };
}

module.exports = { createBookingController };
