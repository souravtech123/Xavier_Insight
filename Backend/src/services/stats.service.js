const { formatLocalDateKey } = require("../utils/analytics");

function createStatsService(db) {
  async function getStats() {
    const todayKey = formatLocalDateKey();

    const [
      tripRes,
      bookingRes,
      eventRes,
      registrationRes,
      internshipRes,
      internshipAppRes,
      promotionRes,
      promotionBookingRes,
      updateRes,
      adRes,
      customerRes,
      visitAllRes,
      visitTodayRes,
    ] = await Promise.all([
      db.query(`
        SELECT
          COUNT(*) AS "totalTrips",
          COALESCE(SUM(CASE WHEN status = 'published' THEN 1 ELSE 0 END), 0) AS "publishedTrips",
          COALESCE(SUM(available_seats), 0) AS "totalAvailableSeats"
        FROM trips
      `),
      db.query(`
        SELECT
          COUNT(*) AS "totalBookings",
          COALESCE(SUM(CASE WHEN status != 'cancelled' THEN travelers ELSE 0 END), 0) AS "bookedTravelers",
          COALESCE(SUM(CASE WHEN status != 'cancelled' THEN total_amount ELSE 0 END), 0) AS "totalRevenue"
        FROM bookings
      `),
      db.query(`
        SELECT
          COUNT(*) AS "totalEvents",
          COALESCE(SUM(CASE WHEN status = 'published' THEN 1 ELSE 0 END), 0) AS "publishedEvents",
          COALESCE(SUM(available_spots), 0) AS "totalAvailableSpots"
        FROM events
      `),
      db.query(`
        SELECT
          COUNT(*) AS "totalRegistrations",
          COALESCE(SUM(CASE WHEN status != 'cancelled' THEN tickets ELSE 0 END), 0) AS "registeredAttendees",
          COALESCE(SUM(CASE WHEN status != 'cancelled' THEN total_amount ELSE 0 END), 0) AS "totalEventRevenue"
        FROM event_registrations
      `),
      db.query(`
        SELECT
          COUNT(*) AS "totalInternships",
          COALESCE(SUM(CASE WHEN status = 'published' THEN 1 ELSE 0 END), 0) AS "publishedInternships",
          COALESCE(SUM(available_openings), 0) AS "totalAvailableOpenings"
        FROM internships
      `),
      db.query(`
        SELECT
          COUNT(*) AS "totalInternshipApplications",
          COALESCE(SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END), 0) AS "pendingInternshipApplications",
          COALESCE(SUM(CASE WHEN status = 'shortlisted' THEN 1 ELSE 0 END), 0) AS "shortlistedInternshipApplications",
          COALESCE(SUM(CASE WHEN status = 'accepted' THEN 1 ELSE 0 END), 0) AS "acceptedInternshipApplications"
        FROM internship_applications
      `),
      db.query(`
        SELECT
          COUNT(*) AS "totalPromotions",
          COALESCE(SUM(CASE WHEN status = 'published' THEN 1 ELSE 0 END), 0) AS "publishedPromotions",
          COALESCE(SUM(available_slots), 0) AS "totalAvailablePromotionSlots"
        FROM promotions
      `),
      db.query(`
        SELECT
          COUNT(*) AS "totalPromotionBookings",
          COALESCE(SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END), 0) AS "pendingPromotionBookings",
          COALESCE(SUM(CASE WHEN status = 'confirmed' THEN 1 ELSE 0 END), 0) AS "confirmedPromotionBookings",
          COALESCE(SUM(CASE WHEN status != 'cancelled' THEN total_amount ELSE 0 END), 0) AS "totalPromotionRevenue"
        FROM promotion_bookings
      `),
      db.query(`
        SELECT
          COUNT(*) AS "totalUpdates",
          COALESCE(SUM(CASE WHEN status = 'published' THEN 1 ELSE 0 END), 0) AS "publishedUpdates",
          COALESCE(SUM(CASE WHEN pinned = 1 THEN 1 ELSE 0 END), 0) AS "pinnedUpdates",
          COALESCE(SUM(CASE WHEN priority = 'urgent' AND status = 'published' THEN 1 ELSE 0 END), 0) AS "urgentUpdates",
          COALESCE(SUM(views), 0) AS "totalUpdateViews"
        FROM updates
      `),
      db.query(`
        SELECT
          COUNT(*) AS "totalAds",
          COALESCE(SUM(CASE WHEN status = 'published' THEN 1 ELSE 0 END), 0) AS "publishedAds",
          COALESCE(SUM(revenue_amount), 0) AS "totalAdRevenue",
          COALESCE(SUM(clicks), 0) AS "totalAdClicks"
        FROM ads
      `),
      db.query(`
        SELECT COUNT(*) AS "totalCustomers" FROM users WHERE role = 'customer'
      `),
      db.query(`
        SELECT
          COUNT(*) AS "totalPageViews",
          COUNT(DISTINCT visitor_id) AS "totalUniqueVisitors"
        FROM page_visits
        WHERE device_type != 'bot'
      `),
      db.query(
        `
          SELECT
            COUNT(*) AS "todayPageViews",
            COUNT(DISTINCT visitor_id) AS "uniqueVisitorsToday"
          FROM page_visits
          WHERE device_type != 'bot' AND visit_date = $1
        `,
        [todayKey]
      ),
    ]);

    const tripStats = tripRes.rows[0] || {};
    const bookingStats = bookingRes.rows[0] || {};
    const eventStats = eventRes.rows[0] || {};
    const registrationStats = registrationRes.rows[0] || {};
    const internshipStats = internshipRes.rows[0] || {};
    const internshipAppStats = internshipAppRes.rows[0] || {};
    const promotionStats = promotionRes.rows[0] || {};
    const promotionBookingStats = promotionBookingRes.rows[0] || {};
    const updateStats = updateRes.rows[0] || {};
    const adStats = adRes.rows[0] || {};
    const customerStats = customerRes.rows[0] || {};
    const visitAllStats = visitAllRes.rows[0] || {};
    const visitTodayStats = visitTodayRes.rows[0] || {};

    return {
      totalTrips: Number(tripStats.totalTrips || 0),
      publishedTrips: Number(tripStats.publishedTrips || 0),
      totalAvailableSeats: Number(tripStats.totalAvailableSeats || 0),
      totalBookings: Number(bookingStats.totalBookings || 0),
      bookedTravelers: Number(bookingStats.bookedTravelers || 0),
      totalRevenue: Number(bookingStats.totalRevenue || 0),
      totalEvents: Number(eventStats.totalEvents || 0),
      publishedEvents: Number(eventStats.publishedEvents || 0),
      totalAvailableSpots: Number(eventStats.totalAvailableSpots || 0),
      totalRegistrations: Number(registrationStats.totalRegistrations || 0),
      registeredAttendees: Number(registrationStats.registeredAttendees || 0),
      totalEventRevenue: Number(registrationStats.totalEventRevenue || 0),
      totalInternships: Number(internshipStats.totalInternships || 0),
      publishedInternships: Number(internshipStats.publishedInternships || 0),
      totalAvailableOpenings: Number(internshipStats.totalAvailableOpenings || 0),
      totalInternshipApplications: Number(
        internshipAppStats.totalInternshipApplications || 0
      ),
      pendingInternshipApplications: Number(
        internshipAppStats.pendingInternshipApplications || 0
      ),
      shortlistedInternshipApplications: Number(
        internshipAppStats.shortlistedInternshipApplications || 0
      ),
      acceptedInternshipApplications: Number(
        internshipAppStats.acceptedInternshipApplications || 0
      ),
      totalPromotions: Number(promotionStats.totalPromotions || 0),
      publishedPromotions: Number(promotionStats.publishedPromotions || 0),
      totalAvailablePromotionSlots: Number(
        promotionStats.totalAvailablePromotionSlots || 0
      ),
      totalPromotionBookings: Number(promotionBookingStats.totalPromotionBookings || 0),
      pendingPromotionBookings: Number(
        promotionBookingStats.pendingPromotionBookings || 0
      ),
      confirmedPromotionBookings: Number(
        promotionBookingStats.confirmedPromotionBookings || 0
      ),
      totalPromotionRevenue: Number(promotionBookingStats.totalPromotionRevenue || 0),
      totalUpdates: Number(updateStats.totalUpdates || 0),
      publishedUpdates: Number(updateStats.publishedUpdates || 0),
      pinnedUpdates: Number(updateStats.pinnedUpdates || 0),
      urgentUpdates: Number(updateStats.urgentUpdates || 0),
      totalUpdateViews: Number(updateStats.totalUpdateViews || 0),
      totalAds: Number(adStats.totalAds || 0),
      publishedAds: Number(adStats.publishedAds || 0),
      totalAdRevenue: Number(adStats.totalAdRevenue || 0),
      totalAdClicks: Number(adStats.totalAdClicks || 0),
      totalCustomers: Number(customerStats.totalCustomers || 0),
      totalPageViews: Number(visitAllStats.totalPageViews || 0),
      todayPageViews: Number(visitTodayStats.todayPageViews || 0),
      uniqueVisitorsToday: Number(visitTodayStats.uniqueVisitorsToday || 0),
      totalUniqueVisitors: Number(visitAllStats.totalUniqueVisitors || 0),
    };
  }

  return { getStats };
}

module.exports = { createStatsService };
