const crypto = require("node:crypto");
const { createHttpError } = require("../utils/errors");
const {
  serializePromotionBookingRow,
  serializePublicPromotionPartner,
} = require("../models/promotionBooking.model");

function createPromotionBookingService(db, promotionService) {
  async function createPromotionBooking(payload) {
    if (!payload || typeof payload !== "object") {
      throw createHttpError(400, "Invalid promotion booking payload.");
    }

    const promotionIdOrSlug = payload.promotionId ?? payload.promotionSlug;
    const promotionType =
      typeof payload.promotionType === "string"
        ? payload.promotionType.trim()
        : "";
    const promotionDescription =
      typeof payload.promotionDescription === "string"
        ? payload.promotionDescription.trim()
        : "";
    const budget =
      typeof payload.budget === "string" ? payload.budget.trim() : "";
    const brandName =
      typeof payload.brandName === "string" ? payload.brandName.trim() : "";
    const contactName =
      typeof payload.contactName === "string" ? payload.contactName.trim() : "";
    const email = typeof payload.email === "string" ? payload.email.trim() : "";
    const phone = typeof payload.phone === "string" ? payload.phone.trim() : "";
    const category =
      typeof payload.category === "string" ? payload.category.trim() : "";
    const campaignUrl =
      typeof payload.campaignUrl === "string" ? payload.campaignUrl.trim() : "";
    const preferredDate =
      typeof payload.preferredDate === "string" ? payload.preferredDate.trim() : "";
    const creativeUrl =
      typeof payload.creativeUrl === "string" ? payload.creativeUrl.trim() : "";
    const adCopy = typeof payload.adCopy === "string" ? payload.adCopy.trim() : "";
    const specialRequests =
      typeof payload.specialRequests === "string"
        ? payload.specialRequests.trim()
        : "";
    const slotsBooked = Number(payload.slotsBooked ?? 1);
    const initialStatus =
      payload.status && ["pending", "contacted", "confirmed"].includes(payload.status)
        ? payload.status
        : "pending";

    const errors = [];
    if (!promotionIdOrSlug && !promotionType) {
      errors.push("Promotion type is required.");
    }
    if (!promotionIdOrSlug && !promotionDescription) {
      errors.push("Please describe what you want to promote.");
    }
    if (!brandName) errors.push("Brand, business, or creator name is required.");
    if (!contactName) errors.push("Contact person name is required.");
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.push("A valid email address is required.");
    }
    if (!phone || phone.replace(/\D/g, "").length < 7) {
      errors.push("A valid phone number is required.");
    }
    if (!Number.isInteger(slotsBooked) || slotsBooked < 1 || slotsBooked > 10) {
      errors.push("Slots requested must be between 1 and 10.");
    }
    if (errors.length > 0) {
      throw createHttpError(400, errors.join(" "));
    }

    const client = await db.connect();
    try {
      await client.query("BEGIN");

      let promotion = null;
      if (promotionIdOrSlug) {
        promotion = await promotionService.getPromotionByIdOrSlug(
          String(promotionIdOrSlug),
          client
        );
        if (!promotion) {
          throw createHttpError(404, "Selected paid promotion package was not found.");
        }
        if (promotion.status !== "published") {
          throw createHttpError(
            400,
            "This paid promotion package is not open for booking."
          );
        }
        if (promotion.availableSlots < slotsBooked) {
          throw createHttpError(
            409,
            promotion.availableSlots === 0
              ? "Sorry, all slots for this paid promotion package are booked."
              : `Only ${promotion.availableSlots} slot(s) left for this paid promotion package.`
          );
        }
      }

      const now = new Date().toISOString();
      const parsedBudgetNum = Number(String(budget).replace(/[^\d.]/g, ""));
      const totalAmount = promotion
        ? Number((promotion.price * slotsBooked).toFixed(2))
        : Number.isFinite(Number(payload.totalAmount)) &&
            Number(payload.totalAmount) > 0
          ? Number(payload.totalAmount)
          : Number.isFinite(parsedBudgetNum) && parsedBudgetNum > 0
            ? parsedBudgetNum
            : 0;

      const bookingRef = `XIP-${new Date().getFullYear()}-${crypto
        .randomBytes(3)
        .toString("hex")
        .toUpperCase()}`;

      const insertRes = await client.query(
        `
          INSERT INTO promotion_bookings (
            booking_ref, promotion_id, promotion_type, promotion_description, budget,
            brand_name, contact_name, email, phone,
            category, campaign_url, preferred_date, creative_url, ad_copy,
            slots_booked, total_amount, special_requests, admin_notes, status, created_at
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, '', $18, $19)
          RETURNING id
        `,
        [
          bookingRef,
          promotion ? promotion.id : null,
          promotionType || (promotion ? promotion.channel : "Custom"),
          promotionDescription,
          budget,
          brandName,
          contactName,
          email,
          phone,
          category,
          campaignUrl,
          preferredDate,
          creativeUrl,
          adCopy,
          slotsBooked,
          totalAmount,
          specialRequests,
          initialStatus,
          now,
        ]
      );

      if (promotion) {
        const nextAvailableSlots = Math.max(0, promotion.availableSlots - slotsBooked);
        await client.query(
          "UPDATE promotions SET available_slots = $1, updated_at = $2 WHERE id = $3",
          [nextAvailableSlots, now, promotion.id]
        );
      }

      await client.query("COMMIT");

      const createdRes = await db.query(
        `
          SELECT pb.*, p.title AS promotion_title, p.slug AS promotion_slug,
                 p.channel AS promotion_channel, p.placement AS promotion_placement
          FROM promotion_bookings pb
          LEFT JOIN promotions p ON p.id = pb.promotion_id
          WHERE pb.id = $1
        `,
        [insertRes.rows[0].id]
      );

      return {
        promotionBooking: serializePromotionBookingRow(createdRes.rows[0]),
        updatedAvailableSlots: promotion
          ? Math.max(0, promotion.availableSlots - slotsBooked)
          : 0,
      };
    } catch (err) {
      await client.query("ROLLBACK").catch(() => {});
      throw err;
    } finally {
      client.release();
    }
  }

  async function listPromotionBookings({ promotionId = "", status = "" } = {}) {
    const clauses = [];
    const params = [];

    if (promotionId) {
      params.push(Number(promotionId));
      clauses.push(`pb.promotion_id = $${params.length}`);
    }
    if (status && status !== "all") {
      params.push(status);
      clauses.push(`pb.status = $${params.length}`);
    }

    const whereSql = clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "";
    const res = await db.query(
      `
        SELECT pb.*, p.title AS promotion_title, p.slug AS promotion_slug,
               p.channel AS promotion_channel, p.placement AS promotion_placement
        FROM promotion_bookings pb
        LEFT JOIN promotions p ON p.id = pb.promotion_id
        ${whereSql}
        ORDER BY pb.id DESC
      `,
      params
    );

    return res.rows.map(serializePromotionBookingRow);
  }

  async function listPublicPromotionPartners() {
    const res = await db.query(
      `
        SELECT pb.id, pb.brand_name, pb.category, pb.campaign_url, pb.creative_url,
               pb.ad_copy, pb.promotion_type,
               p.title AS promotion_title, p.channel AS promotion_channel
        FROM promotion_bookings pb
        LEFT JOIN promotions p ON p.id = pb.promotion_id
        WHERE pb.status = 'confirmed'
        ORDER BY pb.id DESC
      `
    );

    return res.rows.map(serializePublicPromotionPartner);
  }

  async function updatePromotionBookingStatus(id, updateInput) {
    const payload =
      typeof updateInput === "string"
        ? { status: updateInput }
        : updateInput || {};
    const nextStatus = payload.status;

    if (
      nextStatus !== undefined &&
      !["pending", "contacted", "confirmed", "cancelled"].includes(nextStatus)
    ) {
      throw createHttpError(400, "Invalid promotion booking status.");
    }

    const client = await db.connect();
    try {
      await client.query("BEGIN");

      const existingRes = await client.query(
        "SELECT * FROM promotion_bookings WHERE id = $1",
        [Number(id)]
      );
      const existing = existingRes.rows[0];
      if (!existing) {
        throw createHttpError(404, "Promotion booking not found.");
      }

      const resolvedStatus = nextStatus ?? existing.status;
      const resolvedNotes =
        payload.adminNotes !== undefined
          ? String(payload.adminNotes).trim()
          : existing.admin_notes || "";
      const resolvedAmount =
        payload.totalAmount !== undefined &&
        Number.isFinite(Number(payload.totalAmount)) &&
        Number(payload.totalAmount) >= 0
          ? Number(payload.totalAmount)
          : Number(existing.total_amount || 0);

      if (existing.promotion_id) {
        const promotionRes = await client.query(
          "SELECT * FROM promotions WHERE id = $1",
          [existing.promotion_id]
        );
        const promotion = promotionRes.rows[0];
        const now = new Date().toISOString();

        if (existing.status !== "cancelled" && resolvedStatus === "cancelled" && promotion) {
          const restoredSlots = Math.min(
            promotion.total_slots,
            promotion.available_slots + existing.slots_booked
          );
          await client.query(
            "UPDATE promotions SET available_slots = $1, updated_at = $2 WHERE id = $3",
            [restoredSlots, now, promotion.id]
          );
        } else if (
          existing.status === "cancelled" &&
          resolvedStatus !== "cancelled" &&
          promotion
        ) {
          if (promotion.available_slots < existing.slots_booked) {
            throw createHttpError(
              409,
              "Not enough slots available to restore this promotion booking."
            );
          }
          const nextSlots = Math.max(0, promotion.available_slots - existing.slots_booked);
          await client.query(
            "UPDATE promotions SET available_slots = $1, updated_at = $2 WHERE id = $3",
            [nextSlots, now, promotion.id]
          );
        }
      }

      await client.query(
        "UPDATE promotion_bookings SET status = $1, admin_notes = $2, total_amount = $3 WHERE id = $4",
        [resolvedStatus, resolvedNotes, resolvedAmount, existing.id]
      );
      await client.query("COMMIT");

      const updatedRes = await db.query(
        `
          SELECT pb.*, p.title AS promotion_title, p.slug AS promotion_slug,
                 p.channel AS promotion_channel, p.placement AS promotion_placement
          FROM promotion_bookings pb
          LEFT JOIN promotions p ON p.id = pb.promotion_id
          WHERE pb.id = $1
        `,
        [existing.id]
      );

      return serializePromotionBookingRow(updatedRes.rows[0]);
    } catch (err) {
      await client.query("ROLLBACK").catch(() => {});
      throw err;
    } finally {
      client.release();
    }
  }

  async function deletePromotionBooking(id) {
    const client = await db.connect();
    try {
      await client.query("BEGIN");

      const existingRes = await client.query(
        "SELECT * FROM promotion_bookings WHERE id = $1",
        [Number(id)]
      );
      const existing = existingRes.rows[0];
      if (!existing) {
        throw createHttpError(404, "Promotion booking not found.");
      }

      if (existing.status !== "cancelled" && existing.promotion_id) {
        const promotionRes = await client.query(
          "SELECT * FROM promotions WHERE id = $1",
          [existing.promotion_id]
        );
        const promotion = promotionRes.rows[0];
        if (promotion) {
          const restoredSlots = Math.min(
            promotion.total_slots,
            promotion.available_slots + existing.slots_booked
          );
          await client.query(
            "UPDATE promotions SET available_slots = $1, updated_at = $2 WHERE id = $3",
            [restoredSlots, new Date().toISOString(), promotion.id]
          );
        }
      }

      await client.query("DELETE FROM promotion_bookings WHERE id = $1", [existing.id]);
      await client.query("COMMIT");
      return serializePromotionBookingRow(existing);
    } catch (err) {
      await client.query("ROLLBACK").catch(() => {});
      throw err;
    } finally {
      client.release();
    }
  }

  return {
    createPromotionBooking,
    listPromotionBookings,
    listPublicPromotionPartners,
    updatePromotionBookingStatus,
    deletePromotionBooking,
  };
}

module.exports = { createPromotionBookingService };
