const crypto = require("node:crypto");
const { createHttpError } = require("../utils/errors");
const {
  formatLocalDateKey,
  detectDeviceType,
  normalizeReferrerSource,
} = require("../utils/analytics");

function createAnalyticsService(db) {
  async function recordPageVisit(payload = {}, meta = {}) {
    if (!payload || typeof payload !== "object") {
      throw createHttpError(400, "Invalid analytics payload.");
    }
    const rawPath = typeof payload.path === "string" ? payload.path.trim() : "";
    if (!rawPath || !rawPath.startsWith("/")) {
      throw createHttpError(400, "A valid path starting with '/' is required.");
    }
    const cleanPath = rawPath.split("?")[0].split("#")[0].slice(0, 200) || "/";
    const pageTitle = String(payload.pageTitle || "").trim().slice(0, 180);
    const visitorId =
      String(payload.visitorId || "").trim().slice(0, 100) ||
      `anon-${crypto.randomBytes(6).toString("hex")}`;
    const sessionId =
      String(payload.sessionId || "").trim().slice(0, 100) ||
      `sess-${crypto.randomBytes(6).toString("hex")}`;
    const referrer = String(payload.referrer || "").trim().slice(0, 400);
    const userAgent = String(meta.userAgent || payload.userAgent || "")
      .trim()
      .slice(0, 400);
    const deviceType = detectDeviceType(userAgent);
    const nowDate =
      payload.timestamp && !Number.isNaN(Date.parse(payload.timestamp))
        ? new Date(payload.timestamp)
        : new Date();
    const visitDate =
      typeof payload.visitDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(payload.visitDate)
        ? payload.visitDate
        : formatLocalDateKey(nowDate);
    const createdAt = nowDate.toISOString();

    const res = await db.query(
      `
        INSERT INTO page_visits (
          path, page_title, visitor_id, session_id, referrer, user_agent, device_type, visit_date, created_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING id
      `,
      [
        cleanPath,
        pageTitle,
        visitorId,
        sessionId,
        referrer,
        userAgent,
        deviceType,
        visitDate,
        createdAt,
      ]
    );

    return {
      ok: true,
      id: Number(res.rows[0].id),
      path: cleanPath,
      visitDate,
      deviceType,
    };
  }

  async function getAnalyticsOverview({ days = 30 } = {}) {
    const allowedDays = [7, 14, 30, 90, 365];
    const requested = Number(days);
    const rangeDays = allowedDays.includes(requested)
      ? requested
      : Number.isInteger(requested) && requested > 0 && requested <= 365
        ? requested
        : 30;

    const now = new Date();
    const todayKey = formatLocalDateKey(now);
    const yesterdayDate = new Date(now);
    yesterdayDate.setDate(yesterdayDate.getDate() - 1);
    const yesterdayKey = formatLocalDateKey(yesterdayDate);

    const startDate = new Date(now);
    startDate.setDate(startDate.getDate() - (rangeDays - 1));
    const startKey = formatLocalDateKey(startDate);

    const weekStart = new Date(now);
    weekStart.setDate(weekStart.getDate() - 6);
    const weekStartKey = formatLocalDateKey(weekStart);

    const monthStart = new Date(now);
    monthStart.setDate(monthStart.getDate() - 29);
    const monthStartKey = formatLocalDateKey(monthStart);

    const [
      allTimeRes,
      rangeRes,
      todayRes,
      yesterdayRes,
      weekRes,
      monthRes,
      dailyRes,
      todayTsRes,
      topPageRes,
      deviceRes,
      refRes,
      topUpdatesRes,
      recentVisitsRes,
    ] = await Promise.all([
      db.query(`
        SELECT
          COUNT(*) AS "totalViews",
          COUNT(DISTINCT visitor_id) AS "uniqueVisitors",
          COUNT(DISTINCT session_id) AS "totalSessions"
        FROM page_visits
        WHERE device_type != 'bot'
      `),
      db.query(
        `
          SELECT
            COUNT(*) AS "rangeViews",
            COUNT(DISTINCT visitor_id) AS "rangeUniqueVisitors",
            COUNT(DISTINCT session_id) AS "rangeSessions",
            COUNT(DISTINCT path) AS "activePagesCount"
          FROM page_visits
          WHERE device_type != 'bot' AND visit_date >= $1 AND visit_date <= $2
        `,
        [startKey, todayKey]
      ),
      db.query(
        `
          SELECT
            COUNT(*) AS "views",
            COUNT(DISTINCT visitor_id) AS "uniqueVisitors",
            COUNT(DISTINCT session_id) AS "sessions"
          FROM page_visits
          WHERE device_type != 'bot' AND visit_date = $1
        `,
        [todayKey]
      ),
      db.query(
        `
          SELECT
            COUNT(*) AS "views",
            COUNT(DISTINCT visitor_id) AS "uniqueVisitors"
          FROM page_visits
          WHERE device_type != 'bot' AND visit_date = $1
        `,
        [yesterdayKey]
      ),
      db.query(
        `
          SELECT COUNT(*) AS "views", COUNT(DISTINCT visitor_id) AS "uniqueVisitors"
          FROM page_visits
          WHERE device_type != 'bot' AND visit_date >= $1 AND visit_date <= $2
        `,
        [weekStartKey, todayKey]
      ),
      db.query(
        `
          SELECT COUNT(*) AS "views", COUNT(DISTINCT visitor_id) AS "uniqueVisitors"
          FROM page_visits
          WHERE device_type != 'bot' AND visit_date >= $1 AND visit_date <= $2
        `,
        [monthStartKey, todayKey]
      ),
      db.query(
        `
          SELECT
            visit_date AS "date",
            COUNT(*) AS "views",
            COUNT(DISTINCT visitor_id) AS "uniqueVisitors",
            COUNT(DISTINCT session_id) AS "sessions"
          FROM page_visits
          WHERE device_type != 'bot' AND visit_date >= $1 AND visit_date <= $2
          GROUP BY visit_date
          ORDER BY visit_date ASC
        `,
        [startKey, todayKey]
      ),
      db.query(
        `
          SELECT created_at FROM page_visits
          WHERE device_type != 'bot' AND visit_date = $1
        `,
        [todayKey]
      ),
      db.query(
        `
          SELECT
            path,
            MAX(page_title) AS "pageTitle",
            COUNT(*) AS "views",
            COUNT(DISTINCT visitor_id) AS "uniqueVisitors",
            MAX(created_at) AS "lastVisitedAt"
          FROM page_visits
          WHERE device_type != 'bot' AND visit_date >= $1 AND visit_date <= $2
          GROUP BY path
          ORDER BY COUNT(*) DESC, COUNT(DISTINCT visitor_id) DESC
          LIMIT 12
        `,
        [startKey, todayKey]
      ),
      db.query(
        `
          SELECT device_type AS "device", COUNT(*) AS "count"
          FROM page_visits
          WHERE device_type != 'bot' AND visit_date >= $1 AND visit_date <= $2
          GROUP BY device_type
          ORDER BY COUNT(*) DESC
        `,
        [startKey, todayKey]
      ),
      db.query(
        `
          SELECT referrer FROM page_visits
          WHERE device_type != 'bot' AND visit_date >= $1 AND visit_date <= $2
        `,
        [startKey, todayKey]
      ),
      db.query(`
        SELECT id, slug, title, category, priority, views, notice_date AS "noticeDate", status
        FROM updates
        ORDER BY views DESC, id DESC
        LIMIT 8
      `),
      db.query(`
        SELECT id, path, page_title AS "pageTitle", device_type AS "deviceType", referrer, visit_date AS "visitDate", created_at AS "createdAt"
        FROM page_visits
        WHERE device_type != 'bot'
        ORDER BY id DESC
        LIMIT 20
      `),
    ]);

    const allTimeRow = allTimeRes.rows[0] || {};
    const rangeRow = rangeRes.rows[0] || {};
    const todayRow = todayRes.rows[0] || {};
    const yesterdayRow = yesterdayRes.rows[0] || {};
    const weekRow = weekRes.rows[0] || {};
    const monthRow = monthRes.rows[0] || {};

    const dailyMap = new Map(
      dailyRes.rows.map((row) => [
        row.date,
        {
          date: row.date,
          views: Number(row.views || 0),
          uniqueVisitors: Number(row.uniqueVisitors || 0),
          sessions: Number(row.sessions || 0),
        },
      ])
    );

    const daily = [];
    for (let i = rangeDays - 1; i >= 0; i -= 1) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const key = formatLocalDateKey(d);
      daily.push(
        dailyMap.get(key) || {
          date: key,
          views: 0,
          uniqueVisitors: 0,
          sessions: 0,
        }
      );
    }

    const hourlyCounts = Array.from({ length: 24 }, (_, hour) => ({
      hour,
      label: `${String(hour).padStart(2, "0")}:00`,
      views: 0,
    }));
    for (const row of todayTsRes.rows) {
      const parsed = new Date(row.created_at);
      if (!Number.isNaN(parsed.getTime())) {
        hourlyCounts[parsed.getHours()].views += 1;
      }
    }

    const rangeViewsTotal = Number(rangeRow.rangeViews || 0);

    const topPages = topPageRes.rows.map((row) => {
      const views = Number(row.views || 0);
      return {
        path: row.path,
        pageTitle: row.pageTitle || row.path,
        views,
        uniqueVisitors: Number(row.uniqueVisitors || 0),
        sharePct: rangeViewsTotal > 0 ? Number(((views / rangeViewsTotal) * 100).toFixed(1)) : 0,
        lastVisitedAt: row.lastVisitedAt || "",
      };
    });

    const devices = deviceRes.rows.map((row) => {
      const count = Number(row.count || 0);
      return {
        device: row.device || "desktop",
        count,
        sharePct: rangeViewsTotal > 0 ? Number(((count / rangeViewsTotal) * 100).toFixed(1)) : 0,
      };
    });

    const refCounts = new Map();
    for (const row of refRes.rows) {
      const source = normalizeReferrerSource(row.referrer);
      refCounts.set(source, (refCounts.get(source) || 0) + 1);
    }
    const referrers = Array.from(refCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([source, count]) => ({
        source,
        count,
        sharePct: rangeViewsTotal > 0 ? Number(((count / rangeViewsTotal) * 100).toFixed(1)) : 0,
      }));

    const topUpdates = topUpdatesRes.rows.map((row) => ({
      id: row.id,
      slug: row.slug,
      title: row.title,
      category: row.category,
      priority: row.priority,
      views: Number(row.views || 0),
      noticeDate: row.noticeDate || "",
      status: row.status,
    }));

    const recentVisits = recentVisitsRes.rows.map((row) => ({
      id: row.id,
      path: row.path,
      pageTitle: row.pageTitle || row.path,
      deviceType: row.deviceType || "desktop",
      referrer: normalizeReferrerSource(row.referrer),
      visitDate: row.visitDate,
      createdAt: row.createdAt,
    }));

    const todayViews = Number(todayRow.views || 0);
    const yesterdayViews = Number(yesterdayRow.views || 0);
    const viewsGrowthPct =
      yesterdayViews > 0
        ? Number((((todayViews - yesterdayViews) / yesterdayViews) * 100).toFixed(1))
        : todayViews > 0
          ? 100
          : 0;

    return {
      rangeDays,
      startDate: startKey,
      endDate: todayKey,
      summary: {
        allTimeViews: Number(allTimeRow.totalViews || 0),
        allTimeUniqueVisitors: Number(allTimeRow.uniqueVisitors || 0),
        allTimeSessions: Number(allTimeRow.totalSessions || 0),
        rangeViews: rangeViewsTotal,
        rangeUniqueVisitors: Number(rangeRow.rangeUniqueVisitors || 0),
        rangeSessions: Number(rangeRow.rangeSessions || 0),
        activePagesCount: Number(rangeRow.activePagesCount || 0),
        todayViews,
        todayUniqueVisitors: Number(todayRow.uniqueVisitors || 0),
        todaySessions: Number(todayRow.sessions || 0),
        yesterdayViews,
        yesterdayUniqueVisitors: Number(yesterdayRow.uniqueVisitors || 0),
        weekViews: Number(weekRow.views || 0),
        weekUniqueVisitors: Number(weekRow.uniqueVisitors || 0),
        monthViews: Number(monthRow.views || 0),
        monthUniqueVisitors: Number(monthRow.uniqueVisitors || 0),
        avgDailyViews: Number((rangeViewsTotal / rangeDays).toFixed(1)),
        viewsGrowthPct,
      },
      daily,
      hourlyToday: hourlyCounts,
      topPages,
      devices,
      referrers,
      topUpdates,
      recentVisits,
    };
  }

  return {
    recordPageVisit,
    getAnalyticsOverview,
  };
}

module.exports = { createAnalyticsService };
