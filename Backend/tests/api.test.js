const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const request = require("supertest");
const { newDb } = require("pg-mem");
const { createDatabase } = require("../src/db");
const { createApp } = require("../src/app");

async function setupTestApp({ seed = true } = {}) {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "xi-pg-test-"));
  const uploadsDir = path.join(tempDir, "uploads");
  const mem = newDb({ autoCreateForeignKeyIndices: true });
  const { Pool } = mem.adapters.createPg();
  const pool = new Pool();

  const store = await createDatabase({ pool, seed });
  const app = createApp({ store, uploadsDir });

  return {
    app,
    store,
    uploadsDir,
    async cleanup() {
      await store.close();
      fs.rmSync(tempDir, { recursive: true, force: true });
    },
  };
}

test("Trips CRUD, image upload, and Booking seat accounting", async () => {
  const { app, cleanup } = await setupTestApp({ seed: true });

  try {
    // 1. Seeded trips exist
    const listRes = await request(app).get("/api/trips?status=published");
    assert.equal(listRes.status, 200);
    assert.ok(listRes.body.trips.length >= 4);

    // 2. Upload image
    const svgBase64 = Buffer.from(
      '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"></svg>'
    ).toString("base64");
    const uploadRes = await request(app).post("/api/uploads").send({
      filename: "sample-cover.svg",
      dataUrl: `data:image/svg+xml;base64,${svgBase64}`,
    });
    assert.equal(uploadRes.status, 201);
    assert.ok(uploadRes.body.url.startsWith("/uploads/"));

    const imgFetch = await request(app).get(uploadRes.body.url);
    assert.equal(imgFetch.status, 200);

    // 3. Create trip
    const createRes = await request(app)
      .post("/api/trips")
      .send({
        title: "Coorg Coffee & Mist Trail",
        shortDescription: "3 days amidst misty plantations and waterfalls.",
        description: "Full trip description for Coorg.",
        destination: "Coorg, Karnataka",
        duration: "3 Days / 2 Nights",
        price: 4999,
        totalSeats: 10,
        availableSeats: 10,
        category: "Mountain",
        images: [uploadRes.body.url],
        highlights: ["Estate Walk", "Abbey Falls"],
        inclusions: ["Transport", "Stay"],
        itinerary: [{ day: "Day 1", title: "Arrival", details: "Check in" }],
        status: "published",
        featured: true,
      });
    assert.equal(createRes.status, 201);
    const created = createRes.body.trip;
    assert.equal(created.slug, "coorg-coffee-mist-trail");
    assert.equal(created.availableSeats, 10);

    // 4. Fetch by slug
    const bySlugRes = await request(app).get(`/api/trips/${created.slug}`);
    assert.equal(bySlugRes.status, 200);
    assert.equal(bySlugRes.body.trip.id, created.id);

    // 5. Update trip
    const updateRes = await request(app).put(`/api/trips/${created.id}`).send({
      title: "Coorg Coffee & Mist Trail Updated",
      price: 5299,
    });
    assert.equal(updateRes.status, 200);
    assert.equal(updateRes.body.trip.price, 5299);
    assert.equal(updateRes.body.trip.title, "Coorg Coffee & Mist Trail Updated");

    // 6. Consumer booking decrements seats
    const bookRes = await request(app).post("/api/bookings").send({
      tripId: created.id,
      fullName: "Aarav Sharma",
      email: "aarav@example.com",
      phone: "9876543210",
      collegeId: "XI-2026-01",
      travelers: 3,
    });
    assert.equal(bookRes.status, 201);
    assert.equal(bookRes.body.updatedAvailableSeats, 7);
    assert.equal(bookRes.body.booking.totalAmount, 5299 * 3);

    // 7. Cancel booking restores seats
    const cancelRes = await request(app)
      .patch(`/api/bookings/${bookRes.body.booking.id}`)
      .send({ status: "cancelled" });
    assert.equal(cancelRes.status, 200);
    const afterCancel = await request(app).get(`/api/trips/${created.id}`);
    assert.equal(afterCancel.body.trip.availableSeats, 10);

    // 8. Delete trip
    const delRes = await request(app).delete(`/api/trips/${created.id}`);
    assert.equal(delRes.status, 200);
    const afterDel = await request(app).get(`/api/trips/${created.id}`);
    assert.equal(afterDel.status, 404);
  } finally {
    await cleanup();
  }
});

test("Events CRUD and Registration spot accounting", async () => {
  const { app, cleanup } = await setupTestApp({ seed: true });

  try {
    // 1. Seeded events exist
    const listRes = await request(app).get("/api/events?status=published");
    assert.equal(listRes.status, 200);
    assert.ok(listRes.body.events.length >= 4);

    // 2. Create event
    const createRes = await request(app)
      .post("/api/events")
      .send({
        title: "Senior Farewell Soiree",
        shortDescription: "An evening of awards, music, and gala dinner.",
        description: "Full event description for Senior Farewell Soiree.",
        venue: "College Heritage Lawn",
        eventDate: "2027-04-02",
        eventTime: "6:30 PM – 11:00 PM",
        dressCode: "Black Tie",
        price: 650,
        totalSpots: 20,
        availableSpots: 20,
        category: "Farewell",
        images: ["/uploads/seed/farewell-1.svg"],
        highlights: ["Red Carpet", "Awards Night"],
        perks: ["Gala Dinner", "Souvenir"],
        schedule: [{ time: "6:30 PM", title: "Arrival", details: "Red carpet" }],
        status: "published",
        featured: true,
      });
    assert.equal(createRes.status, 201);
    const created = createRes.body.event;
    assert.equal(created.slug, "senior-farewell-soiree");
    assert.equal(created.availableSpots, 20);

    // 3. Fetch by slug
    const bySlugRes = await request(app).get(`/api/events/${created.slug}`);
    assert.equal(bySlugRes.status, 200);
    assert.equal(bySlugRes.body.event.id, created.id);

    // 4. Update event
    const updateRes = await request(app).put(`/api/events/${created.id}`).send({
      title: "Senior Farewell Soiree Updated",
      price: 700,
    });
    assert.equal(updateRes.status, 200);
    assert.equal(updateRes.body.event.price, 700);

    // 5. Register attendee passes (decrements availableSpots)
    const regRes = await request(app).post("/api/registrations").send({
      eventId: created.id,
      fullName: "Diya Nair",
      email: "diya@example.com",
      phone: "9876501234",
      collegeId: "XI-2027-42",
      department: "B.Com",
      yearOfStudy: "TY",
      tickets: 2,
    });
    assert.equal(regRes.status, 201);
    assert.equal(regRes.body.updatedAvailableSpots, 18);
    assert.equal(regRes.body.registration.totalAmount, 1400);
    assert.ok(regRes.body.registration.registrationRef.startsWith("XIE-"));

    // 6. Stats include events & registrations
    const statsRes = await request(app).get("/api/stats");
    assert.equal(statsRes.status, 200);
    assert.ok(statsRes.body.stats.totalEvents >= 5);
    assert.equal(statsRes.body.stats.registeredAttendees, 2);

    // 7. Cancel registration restores spots
    const cancelRes = await request(app)
      .patch(`/api/registrations/${regRes.body.registration.id}`)
      .send({ status: "cancelled" });
    assert.equal(cancelRes.status, 200);
    const afterCancel = await request(app).get(`/api/events/${created.id}`);
    assert.equal(afterCancel.body.event.availableSpots, 20);

    // 8. Delete event
    const delRes = await request(app).delete(`/api/events/${created.id}`);
    assert.equal(delRes.status, 200);
    const afterDel = await request(app).get(`/api/events/${created.id}`);
    assert.equal(afterDel.status, 404);
  } finally {
    await cleanup();
  }
});

test("Internships CRUD and Internship Application workflow", async () => {
  const { app, cleanup } = await setupTestApp({ seed: true });

  try {
    // 1. Seeded internships exist
    const listRes = await request(app).get("/api/internships?status=published");
    assert.equal(listRes.status, 200);
    assert.ok(listRes.body.internships.length >= 3);

    // 2. Create internship opportunity
    const createRes = await request(app)
      .post("/api/internships")
      .send({
        title: "Backend Node.js Intern",
        companyName: "Xavier Tech Studio",
        shortDescription: "Build Express + PostgreSQL APIs for student portals.",
        description: "Full internship description for Backend Node.js Intern.",
        opportunityType: "Internship",
        workMode: "Hybrid",
        location: "Mumbai",
        stipend: "₹15,000 / month",
        duration: "3 Months",
        applyDeadline: "2027-03-15",
        totalOpenings: 3,
        availableOpenings: 3,
        images: ["/uploads/seed/internship-tech-1.svg"],
        skills: ["Node.js", "PostgreSQL"],
        perks: ["Stipend", "Certificate"],
        status: "published",
        featured: true,
      });
    assert.equal(createRes.status, 201);
    const created = createRes.body.internship;
    assert.ok(created.slug.startsWith("backend-node-js-intern"));
    assert.equal(created.availableOpenings, 3);

    // 3. Fetch by slug
    const bySlugRes = await request(app).get(`/api/internships/${created.slug}`);
    assert.equal(bySlugRes.status, 200);
    assert.equal(bySlugRes.body.internship.id, created.id);

    // 4. Update internship
    const updateRes = await request(app).put(`/api/internships/${created.id}`).send({
      stipend: "₹18,000 / month",
    });
    assert.equal(updateRes.status, 200);
    assert.equal(updateRes.body.internship.stipend, "₹18,000 / month");

    // 5. Submit internship application (starts pending)
    const applyRes = await request(app).post("/api/internship-applications").send({
      internshipId: created.id,
      fullName: "Riya Mehta",
      email: "riya@example.com",
      phone: "9820012345",
      collegeId: "XI-2027-101",
      courseYear: "TY BSc IT",
      portfolioUrl: "https://github.com/riyamehta",
      coverNote: "Excited to build Express APIs.",
    });
    assert.equal(applyRes.status, 201);
    assert.equal(applyRes.body.application.status, "pending");
    assert.ok(applyRes.body.application.applicationRef.startsWith("XIJ-"));

    // 6. Accept application decrements availableOpenings
    const acceptRes = await request(app)
      .patch(`/api/internship-applications/${applyRes.body.application.id}`)
      .send({ status: "accepted" });
    assert.equal(acceptRes.status, 200);
    assert.equal(acceptRes.body.application.status, "accepted");

    const afterAccept = await request(app).get(`/api/internships/${created.id}`);
    assert.equal(afterAccept.body.internship.availableOpenings, 2);

    // 7. Rejecting after accept restores opening
    const rejectRes = await request(app)
      .patch(`/api/internship-applications/${applyRes.body.application.id}`)
      .send({ status: "rejected" });
    assert.equal(rejectRes.status, 200);
    const afterReject = await request(app).get(`/api/internships/${created.id}`);
    assert.equal(afterReject.body.internship.availableOpenings, 3);

    // 8. Stats reflect internships & applications
    const statsRes = await request(app).get("/api/stats");
    assert.equal(statsRes.status, 200);
    assert.ok(statsRes.body.stats.totalInternships >= 4);
    assert.equal(statsRes.body.stats.totalInternshipApplications, 1);

    // 9. Delete application & internship
    const delAppRes = await request(app).delete(
      `/api/internship-applications/${applyRes.body.application.id}`
    );
    assert.equal(delAppRes.status, 200);

    const delRoleRes = await request(app).delete(`/api/internships/${created.id}`);
    assert.equal(delRoleRes.status, 200);
    const afterDel = await request(app).get(`/api/internships/${created.id}`);
    assert.equal(afterDel.status, 404);
  } finally {
    await cleanup();
  }
});

test("Paid Promotions CRUD and Promotion Booking slot accounting", async () => {
  const { app, cleanup } = await setupTestApp({ seed: true });

  try {
    // 1. Seeded paid promotion packages exist
    const listRes = await request(app).get("/api/promotions?status=published");
    assert.equal(listRes.status, 200);
    assert.ok(listRes.body.promotions.length >= 4);

    // 2. Create paid promotion package
    const createRes = await request(app)
      .post("/api/promotions")
      .send({
        title: "Campus Reel Takeover",
        shortDescription: "Sponsored campus reel and story link for student launches.",
        description: "Full paid promotion description for Campus Reel Takeover.",
        channel: "Instagram & Reels",
        placement: "1 Collab Reel + 2 Stories",
        duration: "5 Days Active",
        estimatedReach: "12,000+ Student Views",
        price: 3500,
        totalSlots: 4,
        availableSlots: 4,
        images: ["/uploads/seed/promo-reel-1.svg"],
        deliverables: ["1 Collab Reel", "2 Link Stories"],
        guidelines: ["Submit brand brief 48h prior"],
        status: "published",
        featured: true,
      });
    assert.equal(createRes.status, 201);
    const created = createRes.body.promotion;
    assert.equal(created.slug, "campus-reel-takeover");
    assert.equal(created.availableSlots, 4);

    // 3. Fetch by slug
    const bySlugRes = await request(app).get(`/api/promotions/${created.slug}`);
    assert.equal(bySlugRes.status, 200);
    assert.equal(bySlugRes.body.promotion.id, created.id);

    // 4. Update paid promotion package
    const updateRes = await request(app).put(`/api/promotions/${created.id}`).send({
      price: 4000,
    });
    assert.equal(updateRes.status, 200);
    assert.equal(updateRes.body.promotion.price, 4000);

    // 5. Book paid promotion (reserves slots, starts pending)
    const bookRes = await request(app).post("/api/promotion-bookings").send({
      promotionId: created.id,
      brandName: "BrewLab Coffee",
      contactName: "Kabir Sen",
      email: "kabir@brewlab.in",
      phone: "9811122334",
      category: "Food & Cafe",
      campaignUrl: "https://instagram.com/brewlabin",
      preferredDate: "2027-02-10",
      adCopy: "Flat 20% student discount with code XAVIER20",
      slotsBooked: 2,
      specialRequests: "Publish reel before weekend fest",
    });
    assert.equal(bookRes.status, 201);
    assert.equal(bookRes.body.updatedAvailableSlots, 2);
    assert.equal(bookRes.body.promotionBooking.totalAmount, 8000);
    assert.equal(bookRes.body.promotionBooking.status, "pending");
    assert.ok(bookRes.body.promotionBooking.bookingRef.startsWith("XIP-"));

    // 6. Confirm booking & check public partners endpoint hides email/phone
    const confirmRes = await request(app)
      .patch(`/api/promotion-bookings/${bookRes.body.promotionBooking.id}`)
      .send({ status: "confirmed" });
    assert.equal(confirmRes.status, 200);
    assert.equal(confirmRes.body.promotionBooking.status, "confirmed");

    const partnersRes = await request(app).get("/api/promotion-partners");
    assert.equal(partnersRes.status, 200);
    assert.equal(partnersRes.body.partners.length, 1);
    assert.equal(partnersRes.body.partners[0].brandName, "BrewLab Coffee");
    assert.equal(partnersRes.body.partners[0].email, undefined);

    // 7. Stats reflect promotions & bookings
    const statsRes = await request(app).get("/api/stats");
    assert.equal(statsRes.status, 200);
    assert.ok(statsRes.body.stats.totalPromotions >= 5);
    assert.equal(statsRes.body.stats.confirmedPromotionBookings, 1);
    assert.equal(statsRes.body.stats.totalPromotionRevenue, 8000);

    // 8. Cancel booking restores slots
    const cancelRes = await request(app)
      .patch(`/api/promotion-bookings/${bookRes.body.promotionBooking.id}`)
      .send({ status: "cancelled" });
    assert.equal(cancelRes.status, 200);
    const afterCancel = await request(app).get(`/api/promotions/${created.id}`);
    assert.equal(afterCancel.body.promotion.availableSlots, 4);

    // 9. Direct Promotion Request Form (without a pre-created package)
    const customRes = await request(app).post("/api/promotion-bookings").send({
      promotionType: "Instagram Reel & Campus Story",
      promotionDescription: "Promote our new student cafe launch with a 30s reel and 20% off coupon.",
      budget: "5000",
      brandName: "Campus Roasters",
      contactName: "Meera Joshi",
      email: "meera@campusroasters.in",
      phone: "9820099887",
      category: "Food & Cafe",
      campaignUrl: "https://instagram.com/campusroasters",
      preferredDate: "2027-03-05",
      adCopy: "Show student ID for 20% off cold brew!",
      specialRequests: "Need shoot on Friday afternoon",
    });
    assert.equal(customRes.status, 201);
    assert.equal(customRes.body.promotionBooking.promotionId, null);
    assert.equal(customRes.body.promotionBooking.promotionType, "Instagram Reel & Campus Story");
    assert.equal(customRes.body.promotionBooking.status, "pending");
    assert.equal(customRes.body.promotionBooking.totalAmount, 5000);

    // Admin marks as contacted with notes, then confirms with final agreed amount
    const contactedRes = await request(app)
      .patch(`/api/promotion-bookings/${customRes.body.promotionBooking.id}`)
      .send({
        status: "contacted",
        adminNotes: "Called Meera, scheduled reel shoot for Friday 3 PM.",
        totalAmount: 6500,
      });
    assert.equal(contactedRes.status, 200);
    assert.equal(contactedRes.body.promotionBooking.status, "contacted");
    assert.equal(contactedRes.body.promotionBooking.totalAmount, 6500);
    assert.equal(
      contactedRes.body.promotionBooking.adminNotes,
      "Called Meera, scheduled reel shoot for Friday 3 PM."
    );

    const confirmCustomRes = await request(app)
      .patch(`/api/promotion-bookings/${customRes.body.promotionBooking.id}`)
      .send({ status: "confirmed" });
    assert.equal(confirmCustomRes.status, 200);

    const delCustomRes = await request(app).delete(
      `/api/promotion-bookings/${customRes.body.promotionBooking.id}`
    );
    assert.equal(delCustomRes.status, 200);

    // 10. Delete booking & package
    const delBookingRes = await request(app).delete(
      `/api/promotion-bookings/${bookRes.body.promotionBooking.id}`
    );
    assert.equal(delBookingRes.status, 200);

    const delPkgRes = await request(app).delete(`/api/promotions/${created.id}`);
    assert.equal(delPkgRes.status, 200);
    const afterDel = await request(app).get(`/api/promotions/${created.id}`);
    assert.equal(afterDel.status, 404);
  } finally {
    await cleanup();
  }
});

test("College Updates & Notices CRUD, PDF upload, filtering, and view tracking", async () => {
  const { app, cleanup } = await setupTestApp({ seed: true });

  try {
    // 1. Seeded updates exist
    const listRes = await request(app).get("/api/updates?status=published");
    assert.equal(listRes.status, 200);
    assert.ok(listRes.body.updates.length >= 5);

    // 2. Upload PDF circular
    const pdfBase64 = Buffer.from("%PDF-1.4\n%test\n").toString("base64");
    const uploadRes = await request(app).post("/api/uploads").send({
      filename: "exam-circular.pdf",
      dataUrl: `data:application/pdf;base64,${pdfBase64}`,
    });
    assert.equal(uploadRes.status, 201);
    assert.ok(uploadRes.body.url.endsWith(".pdf"));

    // 3. Create update/notice
    const createRes = await request(app)
      .post("/api/updates")
      .send({
        title: "Convocation Gown Distribution Schedule",
        summary: "Graduating seniors can collect convocation gowns from Heritage Hall.",
        content: "Full instructions for gown collection and security deposit refund.",
        category: "Academic",
        priority: "urgent",
        department: "Final Year UG & PG",
        issuedBy: "Principal's Office",
        noticeDate: "2026-12-19",
        attachmentUrl: uploadRes.body.url,
        attachmentLabel: "Download Circular PDF",
        pinned: true,
        featured: true,
        status: "published",
      });
    assert.equal(createRes.status, 201);
    const created = createRes.body.update;
    assert.equal(created.slug, "convocation-gown-distribution-schedule");
    assert.equal(created.priority, "urgent");
    assert.equal(created.pinned, true);
    assert.equal(created.views, 0);

    // 4. Filter by priority & pinned
    const urgentRes = await request(app).get(
      "/api/updates?status=published&priority=urgent&pinned=true"
    );
    assert.equal(urgentRes.status, 200);
    assert.ok(urgentRes.body.updates.some((u) => u.id === created.id));

    // 5. Increment views
    const viewRes = await request(app).post(`/api/updates/${created.slug}/view`);
    assert.equal(viewRes.status, 200);
    assert.equal(viewRes.body.views, 1);

    // 6. Update notice
    const updateRes = await request(app).put(`/api/updates/${created.id}`).send({
      title: "Convocation Gown Distribution Schedule (Revised)",
      status: "draft",
      pinned: false,
    });
    assert.equal(updateRes.status, 200);
    assert.equal(updateRes.body.update.status, "draft");
    assert.equal(updateRes.body.update.pinned, false);

    // 7. Stats reflect updates
    const statsRes = await request(app).get("/api/stats");
    assert.equal(statsRes.status, 200);
    assert.ok(statsRes.body.stats.totalUpdates >= 6);
    assert.ok(statsRes.body.stats.totalUpdateViews >= 1);

    // 8. Delete notice
    const delRes = await request(app).delete(`/api/updates/${created.id}`);
    assert.equal(delRes.status, 200);
    const afterDel = await request(app).get(`/api/updates/${created.id}`);
    assert.equal(afterDel.status, 404);
  } finally {
    await cleanup();
  }
});

test("Analytics visit tracking, unique visitors, bot exclusion, and daily overview", async () => {
  const { app, cleanup } = await setupTestApp({ seed: false });

  try {
    const today = new Date();
    const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(
      2,
      "0"
    )}-${String(today.getDate()).padStart(2, "0")}`;

    // Visit 1: Visitor A views /updates
    const v1 = await request(app)
      .post("/api/analytics/visit")
      .set("User-Agent", "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) Mobile")
      .send({
        path: "/updates",
        pageTitle: "College Updates",
        visitorId: "vis-a",
        sessionId: "sess-1",
        referrer: "https://instagram.com/xaviersinsight",
      });
    assert.equal(v1.status, 201);
    assert.equal(v1.body.deviceType, "mobile");

    // Visit 2: Visitor A views / (same unique visitor, same day)
    const v2 = await request(app)
      .post("/api/analytics/visit")
      .set("User-Agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/128.0.0.0")
      .send({
        path: "/",
        pageTitle: "Home",
        visitorId: "vis-a",
        sessionId: "sess-1",
        referrer: "",
      });
    assert.equal(v2.status, 201);
    assert.equal(v2.body.deviceType, "desktop");

    // Visit 3: Visitor B views /updates
    const v3 = await request(app)
      .post("/api/analytics/visit")
      .set("User-Agent", "Mozilla/5.0 (iPad; CPU OS 17_5 like Mac OS X)")
      .send({
        path: "/updates",
        pageTitle: "College Updates",
        visitorId: "vis-b",
        sessionId: "sess-2",
        referrer: "https://google.com/search?q=xaviers",
      });
    assert.equal(v3.status, 201);
    assert.equal(v3.body.deviceType, "tablet");

    // Visit 4: Bot should be recorded but excluded from overview counts
    const bot = await request(app)
      .post("/api/analytics/visit")
      .set("User-Agent", "Googlebot/2.1 (+http://www.google.com/bot.html)")
      .send({
        path: "/",
        visitorId: "bot-1",
      });
    assert.equal(bot.status, 201);
    assert.equal(bot.body.deviceType, "bot");

    const overviewRes = await request(app).get("/api/analytics/overview?days=7");
    assert.equal(overviewRes.status, 200);
    const { analytics } = overviewRes.body;

    assert.equal(analytics.rangeDays, 7);
    assert.equal(analytics.daily.length, 7);
    assert.equal(analytics.summary.allTimeViews, 3);
    assert.equal(analytics.summary.allTimeUniqueVisitors, 2);
    assert.equal(analytics.summary.todayViews, 3);
    assert.equal(analytics.summary.todayUniqueVisitors, 2);
    assert.equal(analytics.summary.todaySessions, 2);
    assert.equal(analytics.topPages[0].path, "/updates");
    assert.equal(analytics.topPages[0].views, 2);
    assert.equal(analytics.topPages[0].uniqueVisitors, 2);
    assert.ok(analytics.devices.some((d) => d.device === "mobile" && d.count === 1));
    assert.ok(analytics.referrers.some((r) => r.source === "instagram.com" && r.count === 1));
    assert.ok(analytics.daily.some((d) => d.date === todayKey && d.views === 3));

    // Stats include page views
    const statsRes = await request(app).get("/api/stats");
    assert.equal(statsRes.status, 200);
    assert.equal(statsRes.body.stats.totalPageViews, 3);
    assert.equal(statsRes.body.stats.todayPageViews, 3);
    assert.equal(statsRes.body.stats.uniqueVisitorsToday, 2);
  } finally {
    await cleanup();
  }
});

test("Auth register/login/me and Admin Customers list", async () => {
  const { app, cleanup } = await setupTestApp({ seed: false });

  try {
    const regRes = await request(app).post("/api/auth/register").send({
      fullName: "Aryan Verma",
      email: "aryan@xaviers.edu",
      phone: "9876543210",
      collegeId: "XI-2027-09",
      password: "password123",
    });
    assert.equal(regRes.status, 201);
    assert.ok(regRes.body.token);
    assert.equal(regRes.body.user.email, "aryan@xaviers.edu");
    assert.equal(regRes.body.user.password_hash, undefined);

    const loginRes = await request(app).post("/api/auth/login").send({
      email: "aryan@xaviers.edu",
      password: "password123",
    });
    assert.equal(loginRes.status, 200);
    assert.ok(loginRes.body.token);

    const meRes = await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${loginRes.body.token}`);
    assert.equal(meRes.status, 200);
    assert.equal(meRes.body.user.fullName, "Aryan Verma");

    const customersRes = await request(app).get("/api/auth/customers?search=aryan");
    assert.equal(customersRes.status, 200);
    assert.equal(customersRes.body.customers.length, 1);
    assert.equal(customersRes.body.customers[0].collegeId, "XI-2027-09");
  } finally {
    await cleanup();
  }
});

test("Ads CRUD, revenue tracking, click/impression tracking, and Site Settings (Founders + Social Links)", async () => {
  const { app, cleanup } = await setupTestApp({ seed: true });

  try {
    // 1. Seeded ads exist
    const listAds = await request(app).get("/api/ads?status=published");
    assert.equal(listAds.status, 200);
    assert.ok(listAds.body.ads.length >= 2);

    // 2. Create company ad
    const createAd = await request(app).post("/api/ads").send({
      title: "Happy New Year Offer — Campus Cafe",
      subtitle: "Flat 25% off for Xavier's students all week!",
      advertiserName: "BrewLab Cafe",
      adType: "company",
      placement: "home-banner",
      imageUrl: "/uploads/seed/ad-company-1.svg",
      ctaLabel: "Grab Coupon",
      targetUrl: "https://brewlab.in",
      revenueAmount: 9500,
      status: "published",
      featured: true,
    });
    assert.equal(createAd.status, 201);
    const adId = createAd.body.ad.id;

    // 3. Track click & impression
    const clickRes = await request(app).post(`/api/ads/${adId}/click`);
    assert.equal(clickRes.status, 200);
    assert.equal(clickRes.body.clicks, 1);

    // 4. Stats include ad revenue
    const statsRes = await request(app).get("/api/stats");
    assert.equal(statsRes.status, 200);
    assert.ok(statsRes.body.stats.totalAdRevenue >= 9500);

    // 5. Delete ad
    const delAd = await request(app).delete(`/api/ads/${adId}`);
    assert.equal(delAd.status, 200);

    // 6. Site settings (Founders & Social Links)
    const getSettings = await request(app).get("/api/settings");
    assert.equal(getSettings.status, 200);
    assert.ok(getSettings.body.settings.founderImage);

    const updateSettings = await request(app).put("/api/settings").send({
      founderName: "Sourav & Team",
      founderTitle: "Founders, Xavier's Insight",
      instagramUrl: "https://instagram.com/xaviersinsight_official",
      whatsappChannelUrl: "https://whatsapp.com/channel/testchannel",
      whatsappGroupUrl: "https://chat.whatsapp.com/testgroup",
    });
    assert.equal(updateSettings.status, 200);
    assert.equal(updateSettings.body.settings.founderName, "Sourav & Team");
    assert.equal(
      updateSettings.body.settings.whatsappGroupUrl,
      "https://chat.whatsapp.com/testgroup"
    );
  } finally {
    await cleanup();
  }
});
