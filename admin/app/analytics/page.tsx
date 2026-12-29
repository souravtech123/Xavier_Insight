
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  CONSUMER_BASE_URL,
  fetchAnalyticsOverview,
  type AnalyticsOverview,
  type DailyVisitPoint,
} from "@/lib/api";

const RANGE_OPTIONS = [
  { days: 7, label: "7 Days" },
  { days: 14, label: "14 Days" },
  { days: 30, label: "30 Days" },
  { days: 90, label: "90 Days" },
];

const cardClass =
  "rounded-3xl border border-orange-100/80 bg-white shadow-[0_8px_30px_rgba(124,75,30,0.04)]";

const mutedText = "text-stone-500";
const headingText = "text-stone-900";

function formatShortDate(dateKey: string) {
  const parsed = new Date(`${dateKey}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateKey;
  return parsed.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });
}

function formatTime(iso: string) {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function deviceBadgeClasses(device: string) {
  switch (device.toLowerCase()) {
    case "mobile":
      return "bg-orange-50 text-orange-700 ring-1 ring-orange-200";
    case "tablet":
      return "bg-sky-50 text-sky-700 ring-1 ring-sky-200";
    default:
      return "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200";
  }
}

function DailyTrafficChart({ daily }: { daily: DailyVisitPoint[] }) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const maxVal = useMemo(
    () => Math.max(4, ...daily.map((d) => Math.max(d.views, d.uniqueVisitors))),
    [daily]
  );

  const hovered = hoveredIdx !== null ? daily[hoveredIdx] : null;

  const peakPoint = useMemo(() => {
    if (daily.length === 0) return null;
    return daily.reduce(
      (best, cur) => (cur.views > best.views ? cur : best),
      daily[0]
    );
  }, [daily]);

  const showEvery = daily.length <= 14 ? 1 : daily.length <= 30 ? 4 : 12;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-4 text-xs text-stone-500">
          <span className="inline-flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-sm bg-orange-500" />
            Page Views
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-sm bg-sky-400" />
            Unique Visitors
          </span>
        </div>

        <div className="text-xs text-stone-500">
          {hovered ? (
            <span className="rounded-xl border border-orange-100 bg-[#FFFCF8] px-3 py-2">
              <span className="font-semibold text-stone-800">
                {formatShortDate(hovered.date)}
              </span>
              {" · "}
              <span className="font-semibold text-orange-600">
                {hovered.views.toLocaleString("en-IN")} views
              </span>
              {" · "}
              <span className="font-semibold text-sky-600">
                {hovered.uniqueVisitors.toLocaleString("en-IN")} unique
              </span>
              {" · "}
              <span className="text-stone-500">
                {hovered.sessions.toLocaleString("en-IN")} sessions
              </span>
            </span>
          ) : peakPoint ? (
            <span>
              Peak day:{" "}
              <span className="font-semibold text-stone-800">
                {formatShortDate(peakPoint.date)}
              </span>{" "}
              ({peakPoint.views} views)
            </span>
          ) : null}
        </div>
      </div>

      <div className="relative rounded-2xl border border-orange-100 bg-[#FFFCF8] p-4 pt-6">
        <div className="flex h-64 items-end gap-1 sm:gap-1.5">
          {daily.map((point, idx) => {
            const viewHeightPct = Math.max(
              point.views > 0 ? 4 : 0,
              Math.round((point.views / maxVal) * 100)
            );

            const uniqueHeightPct = Math.max(
              point.uniqueVisitors > 0 ? 4 : 0,
              Math.round((point.uniqueVisitors / maxVal) * 100)
            );

            const isHovered = hoveredIdx === idx;

            return (
              <div
                key={point.date}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className={`group flex h-full flex-1 flex-col items-center justify-end rounded-lg px-0.5 transition ${
                  isHovered ? "bg-orange-100/60" : ""
                }`}
                title={`${point.date}: ${point.views} views, ${point.uniqueVisitors} unique visitors`}
              >
                <div className="flex h-full w-full items-end justify-center gap-[2px]">
                  <div
                    className={`w-1/2 max-w-[14px] rounded-t-md transition-all duration-300 ${
                      isHovered ? "bg-orange-400" : "bg-orange-500/85"
                    }`}
                    style={{ height: `${viewHeightPct}%` }}
                  />
                  <div
                    className={`w-1/2 max-w-[14px] rounded-t-md transition-all duration-300 ${
                      isHovered ? "bg-sky-400" : "bg-sky-400/75"
                    }`}
                    style={{ height: `${uniqueHeightPct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-3 flex items-center gap-1 sm:gap-1.5">
          {daily.map((point, idx) => {
            const show =
              idx === 0 || idx === daily.length - 1 || idx % showEvery === 0;

            return (
              <div
                key={`label-${point.date}`}
                className="flex-1 truncate text-center text-[10px] text-stone-400"
              >
                {show ? formatShortDate(point.date) : ""}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function AdminAnalyticsPage() {
  const [days, setDays] = useState(30);
  const [data, setData] = useState<AnalyticsOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState("");

  const loadAnalytics = useCallback(
    async (selectedDays: number, silent = false) => {
      if (silent) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      try {
        const overview = await fetchAnalyticsOverview(selectedDays);
        setData(overview);
        setError("");

        setLastUpdated(
          new Date().toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
          })
        );
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to connect to Backend API. Make sure the Backend server is running on port 5000."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    []
  );

  useEffect(() => {
    let active = true;

    fetchAnalyticsOverview(days)
      .then((overview) => {
        if (!active) return;

        setData(overview);
        setError("");

        setLastUpdated(
          new Date().toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
          })
        );
      })
      .catch((err) => {
        if (!active) return;

        setError(
          err instanceof Error
            ? err.message
            : "Unable to connect to Backend API. Make sure the Backend server is running on port 5000."
        );
      })
      .finally(() => {
        if (active) {
          setLoading(false);
          setRefreshing(false);
        }
      });

    return () => {
      active = false;
    };
  }, [days]);

  function handleExportCsv() {
    if (!data) return;

    const header = "Date,Page Views,Unique Visitors,Sessions";
    const rows = data.daily.map(
      (d) => `${d.date},${d.views},${d.uniqueVisitors},${d.sessions}`
    );

    const csv = [header, ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `xaviers-insight-analytics-${data.rangeDays}d.csv`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  const maxHourly = useMemo(() => {
    if (!data) return 1;
    return Math.max(1, ...data.hourlyToday.map((h) => h.views));
  }, [data]);

  const peakHour = useMemo(() => {
    if (!data || data.hourlyToday.length === 0) return null;

    return data.hourlyToday.reduce(
      (best, cur) => (cur.views > best.views ? cur : best),
      data.hourlyToday[0]
    );
  }, [data]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-stone-900">
            Visitor &amp; Traffic Analytics
          </h1>
          <p className="mt-1 max-w-3xl text-sm leading-6 text-stone-500">
            Track daily page visits, unique visitors, popular college notices,
            devices, and traffic sources across Xavier&apos;s Insight.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-full border border-orange-100 bg-white p-1 shadow-sm">
            {RANGE_OPTIONS.map((opt) => (
              <button
                key={opt.days}
                type="button"
                onClick={() => {
                  if (opt.days !== days) {
                    setLoading(true);
                    setDays(opt.days);
                  }
                }}
                className={`rounded-full px-3.5 py-2 text-xs font-semibold transition ${
                  days === opt.days
                    ? "bg-orange-500 text-white shadow-sm"
                    : "text-stone-500 hover:bg-orange-50 hover:text-orange-700"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={!data}
            onClick={handleExportCsv}
            className="rounded-full border border-orange-200 bg-white px-4 py-2.5 text-xs font-semibold text-stone-700 transition hover:border-orange-400 hover:bg-orange-50 hover:text-orange-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Export CSV
          </button>

          <button
            type="button"
            disabled={refreshing}
            onClick={() => loadAnalytics(days, true)}
            className="rounded-full bg-orange-500 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </div>
      </div>

      {lastUpdated && (
        <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          Live data synced at {lastUpdated}
          {data && (
            <span>
              · Window: {formatShortDate(data.startDate)} –{" "}
              {formatShortDate(data.endDate)}
            </span>
          )}
        </div>
      )}

      {error && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => loadAnalytics(days)}
            className="rounded-full bg-red-100 px-4 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-200"
          >
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {[1, 2, 3, 4, 5].map((n) => (
              <div
                key={n}
                className="h-28 animate-pulse rounded-2xl border border-orange-100 bg-white"
              />
            ))}
          </div>
          <div className="h-80 animate-pulse rounded-3xl border border-orange-100 bg-white" />
        </div>
      ) : data ? (
        <>
          {/* KPI Summary Cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className="rounded-2xl border border-orange-200 bg-gradient-to-br from-orange-50 to-white p-5 shadow-sm">
              <div className="text-xs font-semibold uppercase tracking-wider text-orange-700">
                Today&apos;s Views
              </div>
              <div className="mt-2 text-3xl font-bold text-stone-900">
                {data.summary.todayViews.toLocaleString("en-IN")}
              </div>
              <div className="mt-1 flex items-center gap-2 text-xs">
                <span
                  className={
                    data.summary.viewsGrowthPct >= 0
                      ? "font-semibold text-emerald-600"
                      : "font-semibold text-red-600"
                  }
                >
                  {data.summary.viewsGrowthPct >= 0 ? "+" : ""}
                  {data.summary.viewsGrowthPct}%
                </span>
                <span className="text-stone-500">
                  vs yesterday ({data.summary.yesterdayViews})
                </span>
              </div>
            </div>

            <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
              <div className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                Unique Today
              </div>
              <div className="mt-2 text-3xl font-bold text-sky-600">
                {data.summary.todayUniqueVisitors.toLocaleString("en-IN")}
              </div>
              <div className="mt-1 text-xs text-stone-500">
                {data.summary.todaySessions} sessions today
              </div>
            </div>

            <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
              <div className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                Last {data.rangeDays} Days
              </div>
              <div className="mt-2 text-3xl font-bold text-stone-900">
                {data.summary.rangeViews.toLocaleString("en-IN")}
              </div>
              <div className="mt-1 text-xs text-stone-500">
                {data.summary.rangeUniqueVisitors.toLocaleString("en-IN")}{" "}
                unique visitors
              </div>
            </div>

            <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
              <div className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                Avg Daily Visits
              </div>
              <div className="mt-2 text-3xl font-bold text-emerald-600">
                {data.summary.avgDailyViews.toLocaleString("en-IN")}
              </div>
              <div className="mt-1 text-xs text-stone-500">
                Last 7d: {data.summary.weekViews.toLocaleString("en-IN")} views
              </div>
            </div>

            <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
              <div className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                All-Time Views
              </div>
              <div className="mt-2 text-3xl font-bold text-stone-900">
                {data.summary.allTimeViews.toLocaleString("en-IN")}
              </div>
              <div className="mt-1 text-xs text-stone-500">
                {data.summary.allTimeUniqueVisitors.toLocaleString("en-IN")}{" "}
                total visitors
              </div>
            </div>
          </div>

          {/* Main Daily Chart */}
          <section className={`${cardClass} p-6`}>
            <div className="mb-5">
              <h2 className={`text-lg font-bold ${headingText}`}>
                Daily Page Views &amp; Unique Visitors
              </h2>
              <p className="mt-1 text-xs text-stone-500">
                Hover any day to inspect exact views, unique visitors, and
                sessions.
              </p>
            </div>

            <DailyTrafficChart daily={data.daily} />
          </section>

          {/* Hourly + Device & Referrers */}
          <div className="grid gap-6 lg:grid-cols-3">
            {/* Hourly Traffic Today */}
            <section className={`${cardClass} p-6 lg:col-span-2`}>
              <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className={`text-lg font-bold ${headingText}`}>
                    Today&apos;s Hourly Traffic
                  </h2>
                  <p className="mt-1 text-xs text-stone-500">
                    When students and visitors browse the site today
                    (24-hour distribution).
                  </p>
                </div>

                {peakHour && peakHour.views > 0 && (
                  <span className="rounded-full bg-orange-50 px-3 py-1.5 text-xs font-semibold text-orange-700 ring-1 ring-orange-100">
                    Peak: {peakHour.label} ({peakHour.views})
                  </span>
                )}
              </div>

              <div className="flex h-44 items-end gap-1 rounded-2xl border border-orange-100 bg-[#FFFCF8] p-4">
                {data.hourlyToday.map((bucket) => {
                  const pct = Math.max(
                    bucket.views > 0 ? 5 : 0,
                    Math.round((bucket.views / maxHourly) * 100)
                  );

                  return (
                    <div
                      key={bucket.hour}
                      className="group flex h-full flex-1 flex-col items-center justify-end"
                      title={`${bucket.label}: ${bucket.views} views`}
                    >
                      <div
                        className="w-full rounded-t-sm bg-orange-400 transition group-hover:bg-orange-600"
                        style={{ height: `${pct}%` }}
                      />
                    </div>
                  );
                })}
              </div>

              <div className="mt-3 flex justify-between text-[10px] text-stone-400">
                <span>00:00</span>
                <span>06:00</span>
                <span>12:00</span>
                <span>18:00</span>
                <span>23:00</span>
              </div>
            </section>

            {/* Devices & Referrers */}
            <section className={`${cardClass} space-y-6 p-6`}>
              <div>
                <h2 className={`text-lg font-bold ${headingText}`}>Devices</h2>

                <div className="mt-4 space-y-4">
                  {data.devices.length === 0 ? (
                    <p className="text-xs text-stone-400">
                      No device data yet.
                    </p>
                  ) : (
                    data.devices.map((dev) => (
                      <div key={dev.device} className="space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold capitalize text-stone-700">
                            {dev.device}
                          </span>
                          <span className="text-stone-500">
                            {dev.count.toLocaleString("en-IN")} ({dev.sharePct}%)
                          </span>
                        </div>

                        <div className="h-2 overflow-hidden rounded-full bg-stone-100">
                          <div
                            className={`h-full rounded-full ${
                              dev.device === "mobile"
                                ? "bg-orange-500"
                                : dev.device === "tablet"
                                  ? "bg-sky-400"
                                  : "bg-emerald-500"
                            }`}
                            style={{ width: `${dev.sharePct}%` }}
                          />
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="border-t border-orange-100 pt-5">
                <h2 className={`text-lg font-bold ${headingText}`}>
                  Traffic Sources
                </h2>

                <div className="mt-4 space-y-4">
                  {data.referrers.length === 0 ? (
                    <p className="text-xs text-stone-400">
                      No referrer data yet.
                    </p>
                  ) : (
                    data.referrers.map((ref) => (
                      <div key={ref.source} className="space-y-2">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="truncate font-medium text-stone-700">
                            {ref.source}
                          </span>
                          <span className="shrink-0 text-stone-500">
                            {ref.count} ({ref.sharePct}%)
                          </span>
                        </div>

                        <div className="h-1.5 overflow-hidden rounded-full bg-stone-100">
                          <div
                            className="h-full rounded-full bg-amber-400"
                            style={{ width: `${ref.sharePct}%` }}
                          />
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </section>
          </div>

          {/* Top Pages & Top Updates */}
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Top Pages */}
            <section className={`${cardClass} p-6`}>
              <div className="mb-5">
                <h2 className={`text-lg font-bold ${headingText}`}>
                  Top Visited Pages
                </h2>
                <p className="mt-1 text-xs text-stone-500">
                  {data.summary.activePagesCount} unique routes visited in range
                </p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-orange-100 text-[11px] uppercase tracking-wider text-stone-400">
                      <th className="pb-3 font-semibold">Page</th>
                      <th className="pb-3 text-right font-semibold">Views</th>
                      <th className="pb-3 text-right font-semibold">Unique</th>
                      <th className="pb-3 text-right font-semibold">Share</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-orange-50">
                    {data.topPages.map((page) => (
                      <tr
                        key={page.path}
                        className="transition hover:bg-orange-50/50"
                      >
                        <td className="py-3 pr-3">
                          <a
                            href={`${CONSUMER_BASE_URL}${page.path}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-semibold text-stone-800 transition hover:text-orange-600"
                          >
                            {page.pageTitle || page.path}
                          </a>

                          <div className="mt-0.5 truncate text-[11px] text-stone-400">
                            {page.path}
                          </div>
                        </td>

                        <td className="py-3 text-right font-semibold text-orange-600">
                          {page.views.toLocaleString("en-IN")}
                        </td>

                        <td className="py-3 text-right text-sky-600">
                          {page.uniqueVisitors.toLocaleString("en-IN")}
                        </td>

                        <td className="py-3 pl-3 text-right text-stone-500">
                          <div className="flex items-center justify-end gap-2">
                            <span>{page.sharePct}%</span>
                            <div className="h-1.5 w-12 overflow-hidden rounded-full bg-stone-100">
                              <div
                                className="h-full rounded-full bg-orange-500"
                                style={{
                                  width: `${Math.min(100, page.sharePct)}%`,
                                }}
                              />
                            </div>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Top College Notices */}
            <section className={`${cardClass} p-6`}>
              <div className="mb-5 flex items-center justify-between gap-2">
                <div>
                  <h2 className={`text-lg font-bold ${headingText}`}>
                    Most Read College Updates
                  </h2>
                  <p className="mt-1 text-xs text-stone-500">
                    Engagement across official St. Xavier&apos;s College notices
                  </p>
                </div>

                <Link
                  href="/updates"
                  className="shrink-0 rounded-full border border-orange-200 px-3 py-2 text-xs font-semibold text-stone-600 transition hover:border-orange-400 hover:bg-orange-50 hover:text-orange-700"
                >
                  Manage →
                </Link>
              </div>

              <div className="space-y-3">
                {data.topUpdates.length === 0 ? (
                  <p className="text-xs text-stone-400">
                    No college updates published yet.
                  </p>
                ) : (
                  data.topUpdates.map((notice) => (
                    <div
                      key={notice.id}
                      className="flex items-center justify-between gap-4 rounded-2xl border border-orange-100 bg-[#FFFCF8] p-3.5 transition hover:border-orange-200 hover:bg-orange-50/50"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[10px] font-semibold text-stone-600">
                            {notice.category}
                          </span>

                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
                              notice.priority === "urgent"
                                ? "bg-red-50 text-red-700"
                                : notice.priority === "important"
                                  ? "bg-amber-50 text-amber-700"
                                  : "bg-sky-50 text-sky-700"
                            }`}
                          >
                            {notice.priority}
                          </span>

                          <span className="text-[10px] text-stone-400">
                            {notice.noticeDate}
                          </span>
                        </div>

                        <Link
                          href={`/updates/${notice.id}/edit`}
                          className="mt-1 block truncate text-sm font-semibold text-stone-800 transition hover:text-orange-600"
                        >
                          {notice.title}
                        </Link>
                      </div>

                      <div className="shrink-0 text-right">
                        <div className="text-lg font-bold text-emerald-600">
                          {notice.views.toLocaleString("en-IN")}
                        </div>
                        <div className="text-[10px] uppercase tracking-wider text-stone-400">
                          reads
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>

          {/* Recent Live Visits */}
          <section className={`${cardClass} p-6`}>
            <div className="mb-5">
              <h2 className={`text-lg font-bold ${headingText}`}>
                Recent Page Visits
              </h2>
              <p className="mt-1 text-xs text-stone-500">
                Latest 20 recorded visits across the student portal
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-orange-100 text-[11px] uppercase tracking-wider text-stone-400">
                    <th className="pb-3 font-semibold">Time</th>
                    <th className="pb-3 font-semibold">Page</th>
                    <th className="pb-3 font-semibold">Device</th>
                    <th className="pb-3 font-semibold">Source</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-orange-50">
                  {data.recentVisits.map((visit) => (
                    <tr
                      key={visit.id}
                      className="transition hover:bg-orange-50/50"
                    >
                      <td className="whitespace-nowrap py-3 pr-4 text-stone-500">
                        {formatTime(visit.createdAt)}
                      </td>

                      <td className="py-3 pr-4">
                        <span className="font-medium text-stone-800">
                          {visit.pageTitle || visit.path}
                        </span>
                        <span className="ml-2 text-stone-400">
                          {visit.path}
                        </span>
                      </td>

                      <td className="py-3 pr-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-[10px] font-semibold capitalize ${deviceBadgeClasses(
                            visit.deviceType
                          )}`}
                        >
                          {visit.deviceType}
                        </span>
                      </td>

                      <td className="py-3 text-stone-600">
                        {visit.referrer}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      ) : null}
    </div>
  );
}
