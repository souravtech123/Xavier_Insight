const sampleAds = [
  {
    title: "Happy New Year 2027 — Wishing Every Xaverian a Bold Year Ahead!",
    subtitle:
      "Celebrate new beginnings with curated campus trips, fests, and career launches all year long.",
    advertiserName: "Xavier's Insight",
    adType: "festive",
    placement: "home-banner",
    imageUrl: "/uploads/seed/ad-newyear-1.svg",
    ctaLabel: "Explore 2027 Experiences",
    targetUrl: "/events",
    revenueAmount: 0,
    startDate: "2026-12-25",
    endDate: "2027-01-15",
    status: "published",
    featured: true,
  },
  {
    title: "NovaCloud Student Pro — 50% Off Cloud & Dev Credits",
    subtitle:
      "Sponsored Partner Offer: Verify with your college ID and unlock ₹5,000 in student builder credits.",
    advertiserName: "NovaCloud Systems",
    adType: "company",
    placement: "home-banner",
    imageUrl: "/uploads/seed/ad-company-1.svg",
    ctaLabel: "Claim Student Offer",
    targetUrl: "/internships",
    revenueAmount: 15000,
    startDate: "2026-12-20",
    endDate: "2027-03-31",
    status: "published",
    featured: true,
  },
];

async function seedAds(db, adService) {
  const res = await db.query("SELECT COUNT(*) AS count FROM ads");
  if (Number(res.rows[0].count) === 0) {
    for (const ad of sampleAds) {
      await adService.createAd(ad);
    }
  }
}

module.exports = { sampleAds, seedAds };
