const sampleInternships = [
  {
    title: "Frontend & Next.js Product Intern",
    companyName: "NovaCloud Campus Labs",
    shortDescription:
      "Build student-facing web features using React, Next.js, and Tailwind CSS with mentorship from senior product engineers.",
    description:
      "Join NovaCloud Campus Labs as a Frontend & Product Engineering Intern working directly on live student tools, dashboards, and interactive web apps.\n\nYou will collaborate with designers and backend engineers, ship weekly features, and gain hands-on production code review experience.",
    opportunityType: "Internship",
    workMode: "Hybrid",
    location: "Mumbai / Remote",
    stipend: "₹12,000 / month",
    duration: "3 Months",
    applyDeadline: "2027-02-15",
    totalOpenings: 4,
    availableOpenings: 4,
    featured: true,
    status: "published",
    images: ["/uploads/seed/internship-tech-1.svg"],
    skills: ["React / Next.js", "TypeScript", "Tailwind CSS", "Git & REST APIs"],
    perks: [
      "Paid monthly stipend + performance bonus",
      "Verified Internship Completion Certificate & LOR",
      "Pre-Placement Offer (PPO) opportunity for top performers",
    ],
  },
  {
    title: "UI/UX & Social Media Content Intern",
    companyName: "Xavier's Insight Media Studio",
    shortDescription:
      "Design event posters, Instagram Reels graphics, and campus campaign visuals for 10,000+ students.",
    description:
      "Shape the visual identity of Xavier's Insight across campus trips, Freshers' Night, Xavotsav, and partner campaigns.\n\nIdeal for creative students who love Figma, Canva, motion graphics, and campus storytelling.",
    opportunityType: "Internship",
    workMode: "On-site",
    location: "St. Xavier's Campus, Mumbai",
    stipend: "₹8,000 / month",
    duration: "4 Months",
    applyDeadline: "2027-02-20",
    totalOpenings: 3,
    availableOpenings: 3,
    featured: true,
    status: "published",
    images: ["/uploads/seed/internship-design-1.svg"],
    skills: ["Figma", "Canva / Photoshop", "Reels Editing", "Visual Storytelling"],
    perks: [
      "Flexible college-friendly working hours",
      "All-access passes to flagship campus events",
      "Portfolio-ready real brand campaign credits",
    ],
  },
  {
    title: "Campus Growth & Partnerships Associate (Full-Time / Part-Time)",
    companyName: "FinSpark Student FinTech",
    shortDescription:
      "Lead campus ambassador programs, brand activations, and student onboarding drives across Mumbai colleges.",
    description:
      "Looking for energetic communicators and student leaders to represent FinSpark across college fests, orientation sessions, and digital communities.\n\nGreat stepping stone into growth marketing, B2B partnerships, and startup operations.",
    opportunityType: "Full-Time Job",
    workMode: "Hybrid",
    location: "Mumbai",
    stipend: "₹25,000 / month + Incentives",
    duration: "Full-Time Role",
    applyDeadline: "2027-03-01",
    totalOpenings: 5,
    availableOpenings: 5,
    featured: true,
    status: "published",
    images: ["/uploads/seed/internship-growth-1.svg"],
    skills: ["Communication", "Campus Networking", "Event Operations", "CRM & Sheets"],
    perks: [
      "Fixed monthly pay + uncapped activation incentives",
      "Direct mentorship from startup founders",
      "Travel & event allowance",
    ],
  },
];

async function seedInternships(db, internshipService) {
  const res = await db.query("SELECT COUNT(*) AS count FROM internships");
  if (Number(res.rows[0].count) === 0) {
    for (const item of sampleInternships) {
      await internshipService.createInternship(item);
    }
  }
}

module.exports = { sampleInternships, seedInternships };
