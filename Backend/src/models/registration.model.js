function serializeRegistrationRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    registrationRef: row.registration_ref,
    eventId: row.event_id,
    eventTitle: row.event_title || undefined,
    eventSlug: row.event_slug || undefined,
    eventVenue: row.event_venue || undefined,
    eventDate: row.event_date || undefined,
    fullName: row.full_name,
    email: row.email,
    phone: row.phone,
    collegeId: row.college_id || "",
    department: row.department || "",
    yearOfStudy: row.year_of_study || "",
    tickets: Number(row.tickets),
    totalAmount: Number(row.total_amount),
    specialRequests: row.special_requests || "",
    status: row.status,
    createdAt: row.created_at,
  };
}

module.exports = { serializeRegistrationRow };
