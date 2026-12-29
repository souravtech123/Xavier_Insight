function serializeInternshipApplicationRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    applicationRef: row.application_ref,
    internshipId: row.internship_id,
    userId: row.user_id ? Number(row.user_id) : null,
    internshipTitle: row.internship_title || undefined,
    internshipSlug: row.internship_slug || undefined,
    companyName: row.company_name || undefined,
    opportunityType: row.opportunity_type || undefined,
    fullName: row.full_name,
    email: row.email,
    phone: row.phone,
    collegeId: row.college_id || "",
    courseYear: row.course_year || "",
    portfolioUrl: row.portfolio_url || "",
    resumeUrl: row.resume_url || "",
    coverNote: row.cover_note || "",
    status: row.status,
    createdAt: row.created_at,
  };
}

module.exports = { serializeInternshipApplicationRow };
