
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  CONSUMER_BASE_URL,
  deleteEvent,
  fetchEvents,
  fetchStats,
  resolveImageUrl,
  updateEvent,
  type AdminStats,
  type CampusEvent,
} from "@/lib/api";

const CATEGORIES = [
  "all",
  "Freshers",
  "Farewell",
  "Cultural",
  "Tech Fest",
  "Sports",
  "Workshop",
  "Music",
  "Other",
];

const cardClass =
  "rounded-3xl border border-orange-100/80 bg-white shadow-[0_8px_30px_rgba(124,75,30,0.04)]";

const inputClass =
  "rounded-xl border border-stone-200 bg-[#FFFCF8] px-4 py-2.5 text-sm text-stone-800 outline-none transition placeholder:text-stone-400 focus:border-orange-400 focus:ring-4 focus:ring-orange-100";

export default function AdminEventsDashboard() {
  const [events, setEvents] = useState<CampusEvent[]>([]);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "published" | "draft"
  >("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [busyId, setBusyId] = useState<number | null>(null);
  const [confirmDeleteEvent, setConfirmDeleteEvent] =
    useState<CampusEvent | null>(null);

  const refreshData = useCallback(async () => {
    try {
      const [eventsData, statsData] = await Promise.all([
        fetchEvents({
          status: statusFilter,
          search,
          category: categoryFilter,
        }),
        fetchStats(),
      ]);

      setEvents(eventsData);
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
  }, [statusFilter, search, categoryFilter]);

  useEffect(() => {
    let active = true;

    Promise.all([
      fetchEvents({
        status: statusFilter,
        search,
        category: categoryFilter,
      }),
      fetchStats(),
    ])
      .then(([eventsData, statsData]) => {
        if (!active) return;

        setEvents(eventsData);
        setStats(statsData);
        setError("");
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
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [statusFilter, search, categoryFilter]);

  async function handleToggleStatus(event: CampusEvent) {
    const nextStatus =
      event.status === "published" ? "draft" : "published";

    setBusyId(event.id);

    try {
      await updateEvent(event.id, { status: nextStatus });
      await refreshData();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update status."
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleDeleteConfirmed() {
    if (!confirmDeleteEvent) return;

    setBusyId(confirmDeleteEvent.id);

    try {
      await deleteEvent(confirmDeleteEvent.id);
      setConfirmDeleteEvent(null);
      await refreshData();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to delete event."
      );
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-8 text-stone-900">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-5">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-orange-500">
            Administration
          </span>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-stone-900">
            Events Management
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-stone-500">
            Create, edit, publish, or manage college events like Freshers,
            Farewells, and Campus Fests.
          </p>
        </div>

        <Link
          href="/events/new"
          className="inline-flex items-center gap-2 rounded-full bg-orange-500 px-6 py-3 text-sm font-bold text-white shadow-sm shadow-orange-200 transition hover:bg-orange-600"
        >
          <span>+ Create New Event</span>
        </Link>
      </div>

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className={`${cardClass} p-5`}>
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-stone-500">
              Total Events
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-50 text-orange-500">
              ◈
            </span>
          </div>

          <div className="mt-4 text-3xl font-bold tracking-tight text-stone-900">
            {stats ? stats.totalEvents : "—"}
          </div>

          <div className="mt-1 text-xs text-stone-500">
            {stats
              ? `${stats.publishedEvents} published live`
              : "Loading..."}
          </div>
        </div>

        <div className={`${cardClass} p-5`}>
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-stone-500">
              Open Spots
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-50 text-orange-500">
              ♧
            </span>
          </div>

          <div className="mt-4 text-3xl font-bold tracking-tight text-orange-500">
            {stats ? stats.totalAvailableSpots : "—"}
          </div>

          <div className="mt-1 text-xs text-stone-500">
            Available across all events
          </div>
        </div>

        <div className={`${cardClass} p-5`}>
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-stone-500">
              Registrations
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-50 text-orange-500">
              ♙
            </span>
          </div>

          <div className="mt-4 text-3xl font-bold tracking-tight text-stone-900">
            {stats ? stats.totalRegistrations : "—"}
          </div>

          <div className="mt-1 text-xs text-stone-500">
            {stats
              ? `${stats.registeredAttendees} passes issued`
              : "Loading..."}
          </div>
        </div>

        <div className={`${cardClass} p-5`}>
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-stone-500">
              Pass Value
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              ₹
            </span>
          </div>

          <div className="mt-4 text-3xl font-bold tracking-tight text-emerald-600">
            {stats
              ? `₹${stats.totalEventRevenue.toLocaleString("en-IN")}`
              : "—"}
          </div>

          <div className="mt-1 text-xs text-stone-500">
            Confirmed event passes
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className={`${cardClass} p-4`}>
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by title or venue..."
              className={`${inputClass} w-full sm:w-80`}
            />

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className={inputClass}
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === "all" ? "All Categories" : cat}
                </option>
              ))}
            </select>
          </div>

          <div className="flex w-fit items-center gap-1 rounded-xl border border-orange-100 bg-[#FFFCF8] p-1">
            {(["all", "published", "draft"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`rounded-lg px-4 py-2 text-xs font-bold capitalize transition ${
                  statusFilter === tab
                    ? "bg-orange-500 text-white shadow-sm"
                    : "text-stone-500 hover:bg-orange-50 hover:text-orange-600"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
      </div>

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

      {/* Events List */}
      {loading ? (
        <div className="grid gap-4">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-32 animate-pulse rounded-3xl border border-orange-100 bg-white"
            />
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-orange-200 bg-white p-12 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-50 text-2xl text-orange-500">
            ◈
          </div>

          <h3 className="mt-4 text-lg font-bold text-stone-900">
            No events found
          </h3>

          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-stone-500">
            Create your first college event or adjust your search and filter
            criteria.
          </p>

          <Link
            href="/events/new"
            className="mt-5 inline-flex rounded-full bg-orange-500 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-orange-600"
          >
            + Create New Event
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {events.map((event) => {
            const cover = event.images[0]
              ? resolveImageUrl(event.images[0])
              : "";

            const isBusy = busyId === event.id;

            return (
              <div
                key={event.id}
                className={`${cardClass} flex flex-col justify-between gap-5 p-4 transition hover:border-orange-200 sm:flex-row sm:items-center sm:p-5`}
              >
                {/* Event Information */}
                <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-center">
                  <div className="relative h-40 w-full shrink-0 overflow-hidden rounded-2xl bg-orange-50 sm:h-24 sm:w-40">
                    {cover ? (
                      <img
                        src={cover}
                        alt={event.title}
                        className="h-full w-full object-cover transition duration-500 hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-xs font-medium text-stone-400">
                        No Image
                      </div>
                    )}

                    {event.featured && (
                      <span className="absolute left-2 top-2 rounded-full bg-orange-500 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow-sm">
                        Featured
                      </span>
                    )}
                  </div>

                  <div className="min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${
                          event.status === "published"
                            ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                            : "bg-amber-50 text-amber-700 ring-1 ring-amber-200"
                        }`}
                      >
                        {event.status}
                      </span>

                      <span className="rounded-full bg-orange-50 px-2.5 py-1 text-[10px] font-semibold text-orange-600">
                        {event.category}
                      </span>

                      <span className="text-xs text-stone-400">
                        {event.images.length} photo
                        {event.images.length === 1 ? "" : "s"}
                      </span>
                    </div>

                    <h2 className="truncate text-lg font-bold text-stone-900">
                      {event.title}
                    </h2>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-stone-500">
                      <span>{event.venue}</span>

                      {(event.eventDate || event.eventTime) && (
                        <>
                          <span className="text-orange-300">·</span>
                          <span>
                            {[event.eventDate, event.eventTime]
                              .filter(Boolean)
                              .join(" · ")}
                          </span>
                        </>
                      )}

                      <span className="text-orange-300">·</span>

                      <span className="font-bold text-stone-800">
                        {event.price === 0
                          ? "Free Entry"
                          : `₹${event.price.toLocaleString("en-IN")} / pass`}
                      </span>

                      <span className="text-orange-300">·</span>

                      <span
                        className={
                          event.availableSpots === 0
                            ? "font-bold text-red-500"
                            : "font-semibold text-orange-600"
                        }
                      >
                        {event.availableSpots} / {event.totalSpots} spots left
                      </span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleToggleStatus(event)}
                    className="rounded-full border border-stone-200 bg-white px-3.5 py-2 text-xs font-bold text-stone-600 transition hover:border-orange-200 hover:bg-orange-50 hover:text-orange-600 disabled:opacity-50"
                  >
                    {event.status === "published" ? "Unpublish" : "Publish"}
                  </button>

                  <a
                    href={`${CONSUMER_BASE_URL}/events/${event.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full border border-orange-200 bg-orange-50 px-3.5 py-2 text-xs font-bold text-orange-600 transition hover:bg-orange-100"
                  >
                    Preview ↗
                  </a>

                  <Link
                    href={`/events/${event.id}/edit`}
                    className="rounded-full bg-stone-900 px-4 py-2 text-xs font-bold text-white transition hover:bg-orange-500"
                  >
                    Edit
                  </Link>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => setConfirmDeleteEvent(event)}
                    className="rounded-full border border-red-200 bg-red-50 px-4 py-2 text-xs font-bold text-red-600 transition hover:bg-red-500 hover:text-white disabled:opacity-50"
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {confirmDeleteEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-orange-100 bg-white p-6 shadow-2xl">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-xl text-red-500">
              !
            </div>

            <h3 className="mt-5 text-xl font-bold text-stone-900">
              Delete Event?
            </h3>

            <p className="mt-2 text-sm leading-relaxed text-stone-500">
              Are you sure you want to permanently delete{" "}
              <span className="font-bold text-stone-900">
                {confirmDeleteEvent.title}
              </span>
              ? This will also remove any associated registration records.
            </p>

            <div className="mt-7 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmDeleteEvent(null)}
                className="rounded-full border border-stone-200 px-5 py-2.5 text-sm font-bold text-stone-600 transition hover:bg-stone-50"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={busyId === confirmDeleteEvent.id}
                onClick={handleDeleteConfirmed}
                className="rounded-full bg-red-500 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-red-600 disabled:opacity-50"
              >
                {busyId === confirmDeleteEvent.id
                  ? "Deleting..."
                  : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
