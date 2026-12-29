function serializePromotionBookingRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    bookingRef: row.booking_ref,
    promotionId: row.promotion_id ? Number(row.promotion_id) : null,
    promotionTitle: row.promotion_title || row.promotion_type || "Custom Promotion",
    promotionSlug: row.promotion_slug || undefined,
    promotionChannel: row.promotion_channel || row.promotion_type || "",
    promotionPlacement: row.promotion_placement || "",
    promotionType: row.promotion_type || row.promotion_channel || "Custom",
    promotionDescription: row.promotion_description || "",
    budget: row.budget || "",
    brandName: row.brand_name,
    contactName: row.contact_name,
    email: row.email,
    phone: row.phone,
    category: row.category || "",
    campaignUrl: row.campaign_url || "",
    preferredDate: row.preferred_date || "",
    creativeUrl: row.creative_url || "",
    adCopy: row.ad_copy || "",
    slotsBooked: Number(row.slots_booked || 1),
    totalAmount: Number(row.total_amount || 0),
    specialRequests: row.special_requests || "",
    adminNotes: row.admin_notes || "",
    status: row.status,
    createdAt: row.created_at,
  };
}

function serializePublicPromotionPartner(row) {
  return {
    id: row.id,
    brandName: row.brand_name,
    category: row.category || "",
    campaignUrl: row.campaign_url || "",
    creativeUrl: row.creative_url || "",
    adCopy: row.ad_copy || "",
    promotionTitle: row.promotion_title || row.promotion_type || "Campus Promotion",
    channel: row.promotion_channel || row.promotion_type || "Custom",
  };
}

module.exports = { serializePromotionBookingRow, serializePublicPromotionPartner };
