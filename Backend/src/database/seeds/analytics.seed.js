const { formatLocalDateKey } = require("../../utils/analytics");

async function seedAnalyticsVisits(db) {
  const countRes = await db.query("SELECT COUNT(*) AS count FROM page_visits");
  if (Number(countRes.rows[0].count) !== 0) {
    return;
  }

  const seedPages = [
    { path: "/", title: "Xavier's Insight — Home", weight: 28 },
    { path: "/updates", title: "St. Xavier's College Updates & Notices", weight: 22 },
    { path: "/events", title: "College Events & Fests", weight: 15 },
    { path: "/trips", title: "Campus Trips & Expeditions", weight: 14 },
    {
      path: "/updates/end-semester-examination-timetable-even-semester",
      title: "End-Semester Examination Timetable",
      weight: 9,
    },
    { path: "/sponsors", title: "Sponsor With Us", weight: 6 },
    { path: "/promotions", title: "Paid Promotions", weight: 6 },
  ];

  const weightedPool = [];
  for (const page of seedPages) {
    for (let i = 0; i < page.weight; i += 1) weightedPool.push(page);
  }

  const seedRefs = [
    "",
    "",
    "",
    "",
    "https://instagram.com/xaviersinsight",
    "https://instagram.com/xaviersinsight",
    "https://google.com/search?q=xaviers+insight",
    "https://google.com/search?q=st+xaviers+notices",
    "https://chat.whatsapp.com/campus",
    "https://linkedin.com/company/xaviers-insight",
  ];

  const devicePool = [
    { type: "mobile", ua: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) Mobile" },
    { type: "mobile", ua: "Mozilla/5.0 (Linux; Android 14; Pixel 8) Mobile Safari/537.36" },
    { type: "mobile", ua: "Mozilla/5.0 (Linux; Android 13; SM-S918B) Mobile Safari/537.36" },
    { type: "desktop", ua: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/128.0.0.0" },
    { type: "desktop", ua: "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_5) Safari/605.1.15" },
    { type: "tablet", ua: "Mozilla/5.0 (iPad; CPU OS 17_5 like Mac OS X) Safari/604.1" },
  ];

  const client = await db.connect();
  try {
    await client.query("BEGIN");
    let seedCounter = 1;
    const nextRand = () => {
      seedCounter = (seedCounter * 1664525 + 1013904223) >>> 0;
      return seedCounter / 0xffffffff;
    };

    const now = new Date();
    for (let dayOffset = 29; dayOffset >= 0; dayOffset -= 1) {
      const dayDate = new Date(now);
      dayDate.setDate(dayDate.getDate() - dayOffset);
      const dateKey = formatLocalDateKey(dayDate);

      const isWeekend = dayDate.getDay() === 0 || dayDate.getDay() === 6;
      const base = 18 + Math.round((29 - dayOffset) * 0.75);
      const variance = Math.round(nextRand() * 14);
      const viewsToday = Math.max(8, (isWeekend ? Math.round(base * 0.75) : base) + variance);
      const maxHour = dayOffset === 0 ? Math.max(1, now.getHours()) : 23;

      for (let v = 0; v < viewsToday; v += 1) {
        const page = weightedPool[Math.floor(nextRand() * weightedPool.length)];
        const ref = seedRefs[Math.floor(nextRand() * seedRefs.length)];
        const dev = devicePool[Math.floor(nextRand() * devicePool.length)];
        const visitorNum = Math.floor(nextRand() * Math.max(6, Math.round(viewsToday * 0.58))) + 1;
        const visitorId = `seed-v-${dateKey}-${visitorNum}`;
        const sessionId = `seed-s-${dateKey}-${visitorNum}-${v % 2}`;

        const visitTime = new Date(dayDate);
        const hour = Math.min(maxHour, Math.floor(nextRand() * (maxHour + 1)));
        const minute = Math.floor(nextRand() * 60);
        visitTime.setHours(hour, minute, Math.floor(nextRand() * 60), 0);

        await client.query(
          `
            INSERT INTO page_visits (
              path, page_title, visitor_id, session_id, referrer, user_agent, device_type, visit_date, created_at
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
          `,
          [
            page.path,
            page.title,
            visitorId,
            sessionId,
            ref,
            dev.ua,
            dev.type,
            dateKey,
            visitTime.toISOString(),
          ]
        );
      }
    }
    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}

module.exports = { seedAnalyticsVisits };
