function serializeBookingRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    bookingRef: row.booking_ref,
    tripId: row.trip_id,
    tripTitle: row.trip_title || undefined,
    tripSlug: row.trip_slug || undefined,
    tripDestination: row.trip_destination || undefined,
    fullName: row.full_name,
    email: row.email,
    phone: row.phone,
    collegeId: row.college_id || "",
    travelers: Number(row.travelers),
    totalAmount: Number(row.total_amount),
    specialRequests: row.special_requests || "",
    status: row.status,
    createdAt: row.created_at,
  };
}

module.exports = { serializeBookingRow };
