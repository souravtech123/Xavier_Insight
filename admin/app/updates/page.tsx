
"use client";

import { Bricolage_Grotesque } from "next/font/google";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  CONSUMER_BASE_URL,
  deleteCollegeUpdate,
  fetchStats,
  fetchUpdates,
  resolveImageUrl,
  updateCollegeUpdate,
  type AdminStats,
  type CollegeUpdate,
} from "@/lib/api";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  display: "swap",
});

const CATEGORIES = [
  "all",
  "Academic",
  "Examination",
  "Holiday",
  "Admission",
  "Placement",
  "Cultural",
  "Sports",
  "Administrative",
  "General",
];

const PRIORITIES = ["all", "urgent", "important", "normal"] as const;

export default function AdminUpdatesPage() {
  const [updates, setUpdates] = useState<CollegeUpdate[]>([]);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "published" | "draft"
  >("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");
  const [busyId, setBusyId] = useState<number | null>(null);
  const [confirmDelete, setConfirmDelete] =
    useState<CollegeUpdate | null>(null);

  const refreshData = useCallback(async () => {
    try {
      const [updatesData, statsData] = await Promise.all([
        fetchUpdates({
          status: statusFilter,
          search,
          category: categoryFilter,
          priority: priorityFilter,
        }),
        fetchStats(),
      ]);

      setUpdates(updatesData);
      setStats(statsData);
      setError("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to connect to Backend API. Make sure the Backend server is running on port 5000."
      );
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search, categoryFilter, priorityFilter]);

  useEffect(() => {
    let active = true;

    setLoading(true);

    Promise.all([
      fetchUpdates({
        status: statusFilter,
        search,
        category: categoryFilter,
        priority: priorityFilter,
      }),
      fetchStats(),
    ])
      .then(([updatesData, statsData]) => {
        if (!active) return;

        setUpdates(updatesData);
        setStats(statsData);
        setError("");
      })
      .catch((err) => {
        if (!active) return;

        setError(
          err instanceof Error
            ? err.message
            : "Unable to connect to Backend API."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [statusFilter, search, categoryFilter, priorityFilter]);

  async function handleToggleStatus(notice: CollegeUpdate) {
    setBusyId(notice.id);

    try {
      await updateCollegeUpdate(notice.id, {
        status: notice.status === "published" ? "draft" : "published",
      });

      await refreshData();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update status."
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleTogglePin(notice: CollegeUpdate) {
    setBusyId(notice.id);

    try {
      await updateCollegeUpdate(notice.id, {
        pinned: !notice.pinned,
      });

      await refreshData();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update pin state."
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleDeleteConfirmed() {
    if (!confirmDelete) return;

    setBusyId(confirmDelete.id);

    try {
      await deleteCollegeUpdate(confirmDelete.id);
      setConfirmDelete(null);
      await refreshData();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to delete notice."
      );
    } finally {
      setBusyId(null);
    }
  }

  return (
    <main
      className={`${display.className} relative isolate min-h-screen overflow-hidden bg-[#FFFCF8] text-[#24201D]`}
    >
      {/* Background Decoration */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute -right-40 -top-40 h-[500px] w-[500px] rounded-full bg-orange-200/40 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 h-[400px] w-[400px] rounded-full bg-orange-100/50 blur-3xl" />
      </div>

      <div className="mx-auto w-full max-w-7xl space-y-9 px-5 py-10 sm:px-8 md:px-12 md:py-14">
        {/* Header */}
        <header className="flex flex-col justify-between gap-7 lg:flex-row lg:items-end">
          <div>
            <p className="mb-5 flex items-center gap-3 text-sm font-bold tracking-tight text-[#C2410C]">
              <span className="h-3 w-6 rounded-full bg-[#F97316]" />
              Social Insight
            </p>

            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9A887A]">
              Dashboard / Campus Communications
            </p>

            <h1 className="mt-3 text-4xl font-bold leading-tight tracking-[-0.04em] sm:text-5xl md:text-6xl">
              Updates &
              <span className="block text-[#EA580C]">Notices.</span>
            </h1>

            <p className="mt-4 max-w-2xl text-sm leading-7 text-[#6B6058] md:text-base">
              Keep students informed with official college announcements,
              examination circulars, holiday alerts and important campus
              updates.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/analytics"
              className="rounded-full border border-orange-200 bg-white/80 px-5 py-3 text-sm font-semibold text-[#7C4A2D] transition hover:border-orange-400 hover:bg-orange-50 hover:text-[#C2410C]"
            >
              View Analytics ↗
            </Link>

            <Link
              href="/updates/new"
              className="inline-flex items-center gap-2 rounded-full bg-[#F97316] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-orange-500/20 transition hover:-translate-y-0.5 hover:bg-[#EA580C]"
            >
              <span className="text-lg">+</span>
              Push New Notice
            </Link>
          </div>
        </header>

        {/* Statistics */}
        <section>
          <div className="mb-4">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#9A887A]">
              Overview
            </p>
            <h2 className="mt-1 text-xl font-bold tracking-tight">
              Notice board statistics
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {/* Total Notices */}
            <div className="rounded-3xl border border-orange-100 bg-white/80 p-5 shadow-[0_8px_30px_rgba(120,53,15,0.04)] transition hover:-translate-y-1 hover:shadow-lg">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#9A887A]">
                  Total Notices
                </p>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-50 text-lg text-[#EA580C]">
                  ◈
                </span>
              </div>

              <p className="mt-5 text-3xl font-bold tracking-tight">
                {stats ? stats.totalUpdates : "—"}
              </p>

              <p className="mt-2 text-xs text-[#8B7B70]">
                {stats
                  ? `${stats.publishedUpdates} published live`
                  : "Loading statistics..."}
              </p>
            </div>

            {/* Pinned Alerts */}
            <div className="rounded-3xl border border-orange-100 bg-white/80 p-5 shadow-[0_8px_30px_rgba(120,53,15,0.04)] transition hover:-translate-y-1 hover:shadow-lg">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#9A887A]">
                  Pinned Alerts
                </p>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-50 text-lg text-[#EA580C]">
                  ⌖
                </span>
              </div>

              <p className="mt-5 text-3xl font-bold tracking-tight text-[#EA580C]">
                {stats ? stats.pinnedUpdates : "—"}
              </p>

              <p className="mt-2 text-xs text-[#8B7B70]">
                Fixed at top of notice board
              </p>
            </div>

            {/* Urgent Updates */}
            <div className="rounded-3xl border border-orange-100 bg-white/80 p-5 shadow-[0_8px_30px_rgba(120,53,15,0.04)] transition hover:-translate-y-1 hover:shadow-lg">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#9A887A]">
                  Urgent Active
                </p>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-50 text-lg text-red-600">
                  !
                </span>
              </div>

              <p className="mt-5 text-3xl font-bold tracking-tight text-red-600">
                {stats ? stats.urgentUpdates : "—"}
              </p>

              <p className="mt-2 text-xs text-[#8B7B70]">
                High-priority student alerts
              </p>
            </div>

            {/* Reads */}
            <div className="rounded-3xl border border-orange-100 bg-white/80 p-5 shadow-[0_8px_30px_rgba(120,53,15,0.04)] transition hover:-translate-y-1 hover:shadow-lg">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#9A887A]">
                  Total Notice Reads
                </p>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-green-50 text-lg text-green-700">
                  ↗
                </span>
              </div>

              <p className="mt-5 text-3xl font-bold tracking-tight text-green-700">
                {stats
                  ? stats.totalUpdateViews.toLocaleString("en-IN")
                  : "—"}
              </p>

              <p className="mt-2 text-xs text-[#8B7B70]">
                Across all published notices
              </p>
            </div>
          </div>
        </section>

        {/* Filters */}
        <section className="rounded-3xl border border-orange-100 bg-white/80 p-4 shadow-[0_8px_30px_rgba(120,53,15,0.04)] sm:p-5">
          <div className="mb-4">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#9A887A]">
              Explore
            </p>
            <h2 className="mt-1 text-lg font-bold">
              Search and filter notices
            </h2>
          </div>

          <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search title, department, or issuer..."
                className="w-full rounded-2xl border border-orange-100 bg-[#FFFCF8] px-4 py-3 text-sm text-[#24201D] outline-none transition placeholder:text-[#AA9A8E] focus:border-[#F97316] focus:ring-4 focus:ring-orange-100 sm:w-72"
              />

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="rounded-2xl border border-orange-100 bg-[#FFFCF8] px-4 py-3 text-sm text-[#51453D] outline-none transition focus:border-[#F97316] focus:ring-4 focus:ring-orange-100"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat === "all" ? "All Categories" : cat}
                  </option>
                ))}
              </select>

              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="rounded-2xl border border-orange-100 bg-[#FFFCF8] px-4 py-3 text-sm text-[#51453D] outline-none transition focus:border-[#F97316] focus:ring-4 focus:ring-orange-100"
              >
                {PRIORITIES.map((priority) => (
                  <option key={priority} value={priority}>
                    {priority === "all"
                      ? "All Priorities"
                      : priority.charAt(0).toUpperCase() +
                        priority.slice(1)}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex w-fit items-center gap-1 rounded-2xl border border-orange-100 bg-[#FFF7F0] p-1">
              {(["all", "published", "draft"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setStatusFilter(tab)}
                  className={`rounded-xl px-4 py-2 text-xs font-semibold capitalize transition ${
                    statusFilter === tab
                      ? "bg-[#F97316] text-white shadow-sm"
                      : "text-[#8B7B70] hover:bg-white hover:text-[#24201D]"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Error */}
        {error && (
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
            <span>{error}</span>

            <button
              type="button"
              onClick={refreshData}
              className="rounded-full bg-red-100 px-4 py-2 text-xs font-bold text-red-700 transition hover:bg-red-200"
            >
              Retry
            </button>
          </div>
        )}

        {/* Notice List */}
        <section>
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#9A887A]">
                Your Collection
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight">
                All Notices
              </h2>
            </div>

            <p className="text-xs font-medium text-[#8B7B70]">
              {loading ? "Loading..." : `${updates.length} notices found`}
            </p>
          </div>

          {loading ? (
            <div className="grid gap-4">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-32 animate-pulse rounded-3xl border border-orange-100 bg-white/70"
                />
              ))}
            </div>
          ) : updates.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-orange-200 bg-white/60 px-6 py-16 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-50 text-3xl text-[#EA580C]">
                ◈
              </div>

              <h3 className="mt-5 text-xl font-bold">
                No college notices found
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#8B7B70]">
                No notices match your current filters. Publish your first
                college update or adjust your search criteria.
              </p>

              <Link
                href="/updates/new"
                className="mt-6 inline-flex rounded-full bg-[#F97316] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#EA580C]"
              >
                + Push New Notice
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {updates.map((notice) => {
                const cover = notice.images[0]
                  ? resolveImageUrl(notice.images[0])
                  : "";

                const isBusy = busyId === notice.id;

                return (
                  <article
                    key={notice.id}
                    className="group flex flex-col justify-between gap-5 rounded-3xl border border-orange-100 bg-white/85 p-4 shadow-[0_8px_30px_rgba(120,53,15,0.035)] transition hover:-translate-y-0.5 hover:border-orange-200 hover:shadow-[0_15px_40px_rgba(120,53,15,0.08)] sm:flex-row sm:items-center sm:p-5"
                  >
                    <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-center">
                      {/* Notice Cover */}
                      <div className="relative h-44 w-full shrink-0 overflow-hidden rounded-2xl bg-orange-50 sm:h-28 sm:w-40">
                        {cover ? (
                          <img
                            src={cover}
                            alt={notice.title}
                            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-orange-50 to-orange-100 text-xs font-bold uppercase tracking-wider text-[#C2410C]">
                            {notice.category}
                          </div>
                        )}

                        {notice.pinned && (
                          <span className="absolute left-2 top-2 rounded-full bg-[#F97316] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow-md">
                            Pinned
                          </span>
                        )}
                      </div>

                      {/* Notice Details */}
                      <div className="min-w-0 space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider ${
                              notice.status === "published"
                                ? "bg-green-50 text-green-700 ring-1 ring-green-200"
                                : "bg-amber-50 text-amber-700 ring-1 ring-amber-200"
                            }`}
                          >
                            {notice.status}
                          </span>

                          <span
                            className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider ${
                              notice.priority === "urgent"
                                ? "bg-red-50 text-red-700 ring-1 ring-red-200"
                                : notice.priority === "important"
                                  ? "bg-amber-50 text-amber-700 ring-1 ring-amber-200"
                                  : "bg-sky-50 text-sky-700 ring-1 ring-sky-200"
                            }`}
                          >
                            {notice.priority}
                          </span>

                          <span className="rounded-full bg-orange-50 px-3 py-1 text-[10px] font-semibold text-[#C2410C]">
                            {notice.category}
                          </span>

                          {notice.featured && (
                            <span className="rounded-full bg-orange-100 px-3 py-1 text-[10px] font-semibold text-[#C2410C]">
                              Homepage
                            </span>
                          )}
                        </div>

                        <h3 className="break-words text-lg font-bold tracking-tight text-[#24201D] sm:text-xl">
                          {notice.title}
                        </h3>

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#8B7B70]">
                          <span>{notice.issuedBy}</span>
                          <span>·</span>
                          <span>{notice.department}</span>
                          <span>·</span>
                          <span>Date: {notice.noticeDate}</span>
                          <span>·</span>

                          <span className="font-semibold text-green-700">
                            {notice.views.toLocaleString("en-IN")} reads
                          </span>

                          {notice.attachmentUrl && (
                            <>
                              <span>·</span>
                              <span className="font-semibold text-[#C2410C]">
                                Attachment included
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleTogglePin(notice)}
                        className={`rounded-full border px-4 py-2.5 text-xs font-semibold transition disabled:opacity-50 ${
                          notice.pinned
                            ? "border-orange-300 bg-orange-50 text-[#C2410C] hover:bg-orange-100"
                            : "border-orange-200 text-[#7C4A2D] hover:bg-orange-50"
                        }`}
                      >
                        {notice.pinned ? "Unpin" : "Pin"}
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleToggleStatus(notice)}
                        className="rounded-full border border-orange-200 px-4 py-2.5 text-xs font-semibold text-[#7C4A2D] transition hover:bg-orange-50 disabled:opacity-50"
                      >
                        {notice.status === "published"
                          ? "Unpublish"
                          : "Publish"}
                      </button>

                      <a
                        href={`${CONSUMER_BASE_URL}/updates/${notice.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-full border border-orange-200 px-4 py-2.5 text-xs font-semibold text-[#7C4A2D] transition hover:border-orange-400 hover:bg-orange-50 hover:text-[#C2410C]"
                      >
                        Preview ↗
                      </a>

                      <Link
                        href={`/updates/${notice.id}/edit`}
                        className="rounded-full bg-[#24201D] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#EA580C]"
                      >
                        Edit
                      </Link>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => setConfirmDelete(notice)}
                        className="rounded-full border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-600 transition hover:bg-red-100 disabled:opacity-50"
                      >
                        Delete
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Delete Confirmation Modal */}
        {confirmDelete && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#24201D]/45 p-4 backdrop-blur-sm">
            <div className="w-full max-w-md rounded-[2rem] border border-orange-100 bg-[#FFFCF8] p-7 shadow-2xl sm:p-8">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-xl font-bold text-red-600">
                !
              </div>

              <p className="mt-6 text-xs font-bold uppercase tracking-[0.18em] text-red-600">
                Permanent Action
              </p>

              <h3 className="mt-2 text-2xl font-bold tracking-tight text-[#24201D]">
                Delete this notice?
              </h3>

              <p className="mt-3 text-sm leading-7 text-[#6B6058]">
                Are you sure you want to permanently delete{" "}
                <span className="font-bold text-[#24201D]">
                  {confirmDelete.title}
                </span>
                ?
              </p>

              <div className="mt-8 flex flex-wrap justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setConfirmDelete(null)}
                  className="rounded-full border border-orange-200 px-5 py-2.5 text-sm font-semibold text-[#6B6058] transition hover:bg-orange-50"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  disabled={busyId === confirmDelete.id}
                  onClick={handleDeleteConfirmed}
                  className="rounded-full bg-red-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
                >
                  {busyId === confirmDelete.id
                    ? "Deleting..."
                    : "Yes, Delete"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
