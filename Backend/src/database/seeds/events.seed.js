const sampleEvents = [
  {
    title: "Xavier's Freshers' Night: Neon Genesis 2027",
    shortDescription:
      "Welcome the incoming batch with live DJ sets, Mr. & Ms. Freshers pageant, neon photo zones, and mocktail bar.",
    description:
      "Kick off your college chapter in style at Xavier's flagship Freshers' Night — Neon Genesis.\n\nFrom high-energy icebreakers and the iconic Mr. & Ms. Freshers ramp walk to a full-throttle DJ night under UV lights, this evening is designed to help every first-year student build friendships across departments.\n\nYour pass covers welcome refreshments, interactive photo booths, and entry to the Main Auditorium & Central Lawn celebration.",
    venue: "Main College Auditorium & Central Lawn",
    eventDate: "2027-01-24",
    eventTime: "5:30 PM – 10:30 PM",
    dressCode: "Smart Glam / Neon Accents",
    price: 499,
    totalSpots: 250,
    availableSpots: 142,
    category: "Freshers",
    featured: true,
    status: "published",
    images: [
      "/uploads/seed/freshers-1.svg",
      "/uploads/seed/freshers-2.svg",
    ],
    highlights: [
      "Mr. & Ms. Freshers 2027 ramp walk & talent showcase",
      "Live campus DJ & UV neon dance floor",
      "360° Neon Photo Booth & instant polaroid corner",
      "Best Dressed & Freshers Spirit title awards",
    ],
    perks: [
      "Official Neon Genesis wristband & glow kit",
      "Welcome mocktail & gourmet snack platter",
      "Access to all auditorium & lawn stages",
      "Professional event photography gallery",
    ],
    schedule: [
      {
        time: "5:30 PM",
        title: "Red Carpet Entry & Glow Kit Check-in",
        details:
          "Collect your neon wristbands, grab welcome mocktails, and strike a pose at the 360° photo booth.",
      },
      {
        time: "6:30 PM",
        title: "Opening Act & Mr. & Ms. Freshers Showcase",
        details:
          "Freshers hit the stage for introductions, rapid-fire Q&A, and talent performances.",
      },
      {
        time: "8:15 PM",
        title: "Crowning Ceremony & DJ Afterparty",
        details:
          "Title announcements followed by two hours of non-stop DJ sets on the Central Lawn.",
      },
    ],
  },
  {
    title: "Grand Farewell Gala: Class of 2027",
    shortDescription:
      "A timeless black-tie evening celebrating our graduating seniors with red carpet portraits, yearbook awards, and gala dinner.",
    description:
      "Raise a toast to late-night canteen memories, fest victories, and lifelong friendships at the Grand Farewell Gala for the Class of 2027.\n\nWalk the red carpet in your finest formals, relive campus highlights through a curated memory reel, cheer for senior batch superlatives, and dine together under fairy-lit lawns before the final slow dance and DJ finale.",
    venue: "Xavier's Heritage Quadrangle & Banquet Hall",
    eventDate: "2027-03-21",
    eventTime: "6:00 PM – 11:00 PM",
    dressCode: "Black Tie / Formal Ethnic",
    price: 799,
    totalSpots: 200,
    availableSpots: 86,
    category: "Farewell",
    featured: true,
    status: "published",
    images: [
      "/uploads/seed/farewell-1.svg",
      "/uploads/seed/farewell-2.svg",
    ],
    highlights: [
      "Red carpet arrival & studio portrait session",
      "Senior Batch Superlatives & Nostalgia Memory Reel",
      "Live acoustic tribute by the College Music Society",
      "Candlelit lawn dinner & farewell DJ finale",
    ],
    perks: [
      "3-course gala buffet dinner & dessert bar",
      "Personalized Class of 2027 keepsake souvenir",
      "High-res portrait download link after the gala",
      "Dedicated seating zones by department",
    ],
    schedule: [
      {
        time: "6:00 PM",
        title: "Red Carpet Portraits & Memory Wall",
        details:
          "Sign the Class of 2027 canvas, take studio portraits with friends, and enjoy welcome hors d'oeuvres.",
      },
      {
        time: "7:15 PM",
        title: "Tribute Film & Senior Title Awards",
        details:
          "Throwback video montage, faculty wishes, and the annual Farewell Titles ceremony.",
      },
      {
        time: "8:45 PM",
        title: "Gala Dinner & Last Dance Finale",
        details:
          "Buffet feast in the Quadrangle followed by a nostalgic playlist and DJ set.",
      },
    ],
  },
  {
    title: "Xavotsav: Annual Cultural & Music Fest",
    shortDescription:
      "Two-stage campus carnival featuring Battle of Bands, street dance face-offs, indie flea market, and headline concert.",
    description:
      "Xavier's flagship inter-collegiate cultural festival returns bigger than ever!\n\nExperience electrifying Battle of Bands auditions, high-octane choreography showdowns, slam poetry lounges, and a vibrant student flea market stacked with artisanal food stalls—culminating in an open-air pro-show concert.",
    venue: "College Sports Ground & Amphitheatre",
    eventDate: "2027-02-14",
    eventTime: "11:00 AM – 9:30 PM",
    dressCode: "Fest Streetwear / Casual",
    price: 299,
    totalSpots: 500,
    availableSpots: 310,
    category: "Cultural",
    featured: true,
    status: "published",
    images: [
      "/uploads/seed/fest-1.svg",
      "/uploads/seed/fest-2.svg",
    ],
    highlights: [
      "Inter-college Battle of Bands & Street Dance Showdown",
      "30+ student food, thrift & art flea stalls",
      "Open-mic comedy & slam poetry amphitheatre",
      "Headline live concert under the evening sky",
    ],
    perks: [
      "All-day arena & pro-show concert pass",
      "₹100 food & flea market festival voucher",
      "Priority entry gate for registered students",
    ],
    schedule: [
      {
        time: "11:00 AM",
        title: "Gates Open & Flea Market Carnival",
        details:
          "Explore student-run stalls, art installations, and morning acoustic performances.",
      },
      {
        time: "2:30 PM",
        title: "Dance Face-Off & Battle of Bands",
        details:
          "Top campus crews and bands compete on the Main Stage.",
      },
      {
        time: "7:00 PM",
        title: "Pro-Show Headliner Concert",
        details:
          "Main ground lights up for the closing live band & electronic set.",
      },
    ],
  },
  {
    title: "Insight Summit & Campus Hackathon",
    shortDescription:
      "Build real-world AI & web products in 24 hours, pitch to alumni founders, and win prizes worth ₹50,000.",
    description:
      "Calling builders, designers, and problem-solvers across every stream!\n\nInsight Summit pairs rapid product prototyping with fireside chats from alumni founders and engineering leaders. Register solo or with your squad, grab unlimited midnight coffee, and demo your solution to win cash grants and internship fast-tracks.",
    venue: "Innovation Lab & Seminar Complex",
    eventDate: "2027-03-01",
    eventTime: "9:00 AM – 6:00 PM",
    dressCode: "Smart Casual (Bring Laptops)",
    price: 0,
    totalSpots: 120,
    availableSpots: 48,
    category: "Tech Fest",
    featured: false,
    status: "published",
    images: [
      "/uploads/seed/tech-1.svg",
      "/uploads/seed/tech-2.svg",
    ],
    highlights: [
      "Hands-on AI, Web & Product Design tracks",
      "1-on-1 mentorship from Xavier's alumni founders",
      "Live pitch showcase & ₹50,000 prize pool",
      "Participation certificates for all finishers",
    ],
    perks: [
      "Free registration for all verified students",
      "Lunch, energy snacks & midnight chai bar",
      "Event tee & sticker pack at check-in",
    ],
    schedule: [
      {
        time: "9:00 AM",
        title: "Check-in, Keynotes & Problem Reveal",
        details:
          "Team check-in, keynote fireside chat, and challenge track announcements.",
      },
      {
        time: "11:00 AM",
        title: "Build Sprint & Mentor Office Hours",
        details:
          "Focused building session with design and engineering mentors circulating.",
      },
      {
        time: "4:00 PM",
        title: "Live Demo Day & Awards",
        details:
          "Top teams present 3-minute demos followed by jury awards.",
      },
    ],
  },
];

async function seedEvents(db, eventService) {
  const res = await db.query("SELECT COUNT(*) AS count FROM events");
  if (Number(res.rows[0].count) === 0) {
    for (const event of sampleEvents) {
      await eventService.createEvent(event);
    }
  }
}

module.exports = { sampleEvents, seedEvents };
