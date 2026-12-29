const samplePromotions = [
  {
    title: "Instagram Reel + Story Spotlight",
    shortDescription:
      "Custom campus-style Reel produced by Xavier's Insight creators plus 3 swipe-up story frames with your brand tag and promo code.",
    description:
      "Put your product, cafe, app, or event right into the feed of thousands of college students across Xavier's Insight's flagship Instagram channel.\n\nOur creative media squad scripts, shoots, and edits a native 30–45 second Reel tailored to student humor and lifestyle, paired with 3 high-conversion story frames featuring clickable UTM links and exclusive student discount codes.",
    channel: "Instagram & Reels",
    placement: "1 Collab Reel + 3 Story Frames",
    duration: "7 Days Active Campaign",
    estimatedReach: "18,000+ Student Views",
    price: 4999,
    totalSlots: 8,
    availableSlots: 6,
    featured: true,
    status: "published",
    images: [
      "/uploads/seed/promo-reel-1.svg",
    ],
    deliverables: [
      "30–45 sec scripted & edited vertical Reel on @xaviersinsight",
      "3 sequential Instagram Stories with clickable link sticker",
      "Pinned comment & bio link highlight for 7 days",
      "7-day post-campaign reach, saves & link-click analytics",
    ],
    guidelines: [
      "Provide brand logo, product link, and optional student promo code",
      "48-hour creative review before scheduled go-live date",
      "Compliant with campus community & student-friendly content norms",
    ],
  },
  {
    title: "Story Blitz & Campus Broadcast Pack",
    shortDescription:
      "Rapid 48-hour visibility across Instagram Stories, official WhatsApp student channels, and the weekly campus digest.",
    description:
      "Perfect for flash sales, workshop signups, cafe openings, and internship drives that need immediate student action.\n\nYour poster and call-to-action go out simultaneously across our Instagram Stories and verified student broadcast lists so your offer lands directly on students' phones.",
    channel: "Newsletter & Broadcast",
    placement: "Story Tag + Student Broadcast",
    duration: "48-Hour Flash Push",
    estimatedReach: "6,500+ Direct Student Impressions",
    price: 1999,
    totalSlots: 15,
    availableSlots: 12,
    featured: true,
    status: "published",
    images: [
      "/uploads/seed/promo-story-1.svg",
    ],
    deliverables: [
      "2 branded Instagram Story frames with direct CTA link",
      "1 curated feature card in our Campus Community Broadcast",
      "Mention in the Xavier's Insight Weekly Student Digest",
    ],
    guidelines: [
      "Submit high-res 9:16 story creative or brand kit upon booking",
      "Include clear CTA URL or registration form link",
      "Fast 24-hour turnaround once creative is approved",
    ],
  },
  {
    title: "Digital Event Pass & Portal Banner",
    shortDescription:
      "Sponsored banner placement across the Xavier's Insight web portal, trip booking confirmations, and digital event passes.",
    description:
      "Capture high-intent campus audiences while they browse upcoming trips and register for flagship college events.\n\nYour brand banner is displayed in our promoted slots on the web portal and embedded inside downloadable student event passes for sustained, high-trust recall.",
    channel: "Campus Digital",
    placement: "Portal Banner + Pass Footer",
    duration: "14 Days Active Placement",
    estimatedReach: "10,000+ Portal & Pass Views",
    price: 7999,
    totalSlots: 5,
    availableSlots: 4,
    featured: true,
    status: "published",
    images: [
      "/uploads/seed/promo-banner-1.svg",
    ],
    deliverables: [
      "Featured brand banner on Xavier's Insight portal",
      "Logo + offer strip on digital event & trip confirmation views",
      "Trackable click-through link to your landing page or coupon",
    ],
    guidelines: [
      "1200x400px landscape banner or vector logo + short offer line",
      "Maximum 1 brand per category per 14-day window",
    ],
  },
  {
    title: "Full Campus Launch Combo",
    shortDescription:
      "All-in-one paid promotion bundle combining an Instagram Reel, story blitz, portal banner, and campus flyer distribution.",
    description:
      "Built for ambitious brand launches, new student apps, coaching cohorts, and city-wide events aiming for maximum campus share-of-voice.\n\nCombines digital storytelling with physical campus touchpoints so students see your brand both online and on-ground throughout a two-week sprint.",
    channel: "Combo Package",
    placement: "Reel + Stories + Portal + On-Campus",
    duration: "14 Days Multi-Touch Sprint",
    estimatedReach: "25,000+ Combined Impressions",
    price: 12999,
    totalSlots: 4,
    availableSlots: 3,
    featured: false,
    status: "published",
    images: [
      "/uploads/seed/promo-combo-1.svg",
    ],
    deliverables: [
      "1 custom Collab Reel + 5 Story frames across 2 weeks",
      "14-day Portal Banner & Community Broadcast mention",
      "On-campus QR flyer / coupon distribution at trip & event desks",
      "Dedicated account coordinator & full performance report",
    ],
    guidelines: [
      "Kickoff call scheduled within 24 hours of booking",
      "Print-ready QR flyer artwork due 3 days prior to launch",
    ],
  },
];

async function seedPromotions(db, promotionService) {
  const res = await db.query("SELECT COUNT(*) AS count FROM promotions");
  if (Number(res.rows[0].count) === 0) {
    for (const promo of samplePromotions) {
      await promotionService.createPromotion(promo);
    }
  }
}

module.exports = { samplePromotions, seedPromotions };
