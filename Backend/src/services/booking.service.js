const crypto = require("node:crypto");
const { createHttpError } = require("../utils/errors");
const { serializeBookingRow } = require("../models/booking.model");

function createBookingService(db, tripService) {
  async function createBooking(payload) {
    if (!payload || typeof payload !== "object") {
      throw createHttpError(400, "Invalid booking payload.");
    }

    const tripIdOrSlug = payload.tripId ?? payload.tripSlug;
    const fullName = typeof payload.fullName === "string" ? payload.fullName.trim() : "";
    const email = typeof payload.email === "string" ? payload.email.trim() : "";
    const phone = typeof payload.phone === "string" ? payload.phone.trim() : "";
    const collegeId = typeof payload.collegeId === "string" ? payload.collegeId.trim() : "";
    const specialRequests =
      typeof payload.specialRequests === "string" ? payload.specialRequests.trim() : "";
    const travelers = Number(payload.travelers ?? 1);

    const errors = [];
    if (!tripIdOrSlug) errors.push("Trip selection is required.");
    if (!fullName) errors.push("Full name is required.");
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.push("A valid email address is required.");
    }
    if (!phone || phone.replace(/\D/g, "").length < 7) {
      errors.push("A valid phone number is required.");
    }
    if (!Number.isInteger(travelers) || travelers < 1 || travelers > 20) {
      errors.push("Travelers must be between 1 and 20.");
    }
    if (errors.length > 0) {
      throw createHttpError(400, errors.join(" "));
    }

    const client = await db.connect();
    try {
      await client.query("BEGIN");

      const trip = await tripService.getTripByIdOrSlug(String(tripIdOrSlug), client);
      if (!trip) {
        throw createHttpError(404, "Selected trip was not found.");
      }
      if (trip.status !== "published") {
        throw createHttpError(400, "This trip is not open for booking.");
      }
      if (trip.availableSeats < travelers) {
        throw createHttpError(
          409,
          trip.availableSeats === 0
            ? "Sorry, this trip is sold out."
            : `Only ${trip.availableSeats} seat(s) left for this trip.`
        );
      }

      const now = new Date().toISOString();
      const totalAmount = Number((trip.price * travelers).toFixed(2));
      const bookingRef = `XI-${new Date().getFullYear()}-${crypto
        .randomBytes(3)
        .toString("hex")
        .toUpperCase()}`;

      const insertRes = await client.query(
        `
          INSERT INTO bookings (
            booking_ref, trip_id, full_name, email, phone, college_id,
            travelers, total_amount, special_requests, status, created_at
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'confirmed', $10)
          RETURNING id
        `,
        [
          bookingRef,
          trip.id,
          fullName,
          email,
          phone,
          collegeId,
          travelers,
          totalAmount,
          specialRequests,
          now,
        ]
      );

      const nextAvailableSeats = Math.max(0, trip.availableSeats - travelers);
      await client.query(
        "UPDATE trips SET available_seats = $1, updated_at = $2 WHERE id = $3",
        [nextAvailableSeats, now, trip.id]
      );

      await client.query("COMMIT");

      const createdRes = await db.query(
        `
          SELECT b.*, t.title AS trip_title, t.slug AS trip_slug, t.destination AS trip_destination
          FROM bookings b
          JOIN trips t ON t.id = b.trip_id
          WHERE b.id = $1
        `,
        [insertRes.rows[0].id]
      );

      return {
        booking: serializeBookingRow(createdRes.rows[0]),
        updatedAvailableSeats: trip.availableSeats - travelers,
      };
    } catch (err) {
      await client.query("ROLLBACK").catch(() => {});
      throw err;
    } finally {
      client.release();
    }
  }

  async function listBookings({ tripId = "", status = "" } = {}) {
    const clauses = [];
    const params = [];

    if (tripId) {
      params.push(Number(tripId));
      clauses.push(`b.trip_id = $${params.length}`);
    }
    if (status && status !== "all") {
      params.push(status);
      clauses.push(`b.status = $${params.length}`);
    }

    const whereSql = clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "";
    const res = await db.query(
      `
        SELECT b.*, t.title AS trip_title, t.slug AS trip_slug, t.destination AS trip_destination
        FROM bookings b
        JOIN trips t ON t.id = b.trip_id
        ${whereSql}
        ORDER BY b.id DESC
      `,
      params
    );

    return res.rows.map(serializeBookingRow);
  }

  async function updateBookingStatus(id, nextStatus) {
    if (!["confirmed", "pending", "cancelled"].includes(nextStatus)) {
      throw createHttpError(400, "Invalid booking status.");
    }

    const client = await db.connect();
    try {
      await client.query("BEGIN");

      const existingRes = await client.query("SELECT * FROM bookings WHERE id = $1", [
        Number(id),
      ]);
      const existing = existingRes.rows[0];
      if (!existing) {
        throw createHttpError(404, "Booking not found.");
      }

      const tripRes = await client.query("SELECT * FROM trips WHERE id = $1", [
        existing.trip_id,
      ]);
      const trip = tripRes.rows[0];
      const now = new Date().toISOString();

      if (existing.status !== "cancelled" && nextStatus === "cancelled" && trip) {
        const restoredSeats = Math.min(
          trip.total_seats,
          trip.available_seats + existing.travelers
        );
        await client.query(
          "UPDATE trips SET available_seats = $1, updated_at = $2 WHERE id = $3",
          [restoredSeats, now, trip.id]
        );
      } else if (existing.status === "cancelled" && nextStatus !== "cancelled" && trip) {
        if (trip.available_seats < existing.travelers) {
          throw createHttpError(409, "Not enough seats available to re-confirm booking.");
        }
        const nextSeats = Math.max(0, trip.available_seats - existing.travelers);
        await client.query(
          "UPDATE trips SET available_seats = $1, updated_at = $2 WHERE id = $3",
          [nextSeats, now, trip.id]
        );
      }

      await client.query("UPDATE bookings SET status = $1 WHERE id = $2", [
        nextStatus,
        existing.id,
      ]);
      await client.query("COMMIT");

      const updatedRes = await db.query(
        `
          SELECT b.*, t.title AS trip_title, t.slug AS trip_slug, t.destination AS trip_destination
          FROM bookings b
          JOIN trips t ON t.id = b.trip_id
          WHERE b.id = $1
        `,
        [existing.id]
      );

      return serializeBookingRow(updatedRes.rows[0]);
    } catch (err) {
      await client.query("ROLLBACK").catch(() => {});
      throw err;
    } finally {
      client.release();
    }
  }

  return {
    createBooking,
    listBookings,
    updateBookingStatus,
  };
}

module.exports = { createBookingService };
