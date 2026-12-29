
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Bricolage_Grotesque } from "next/font/google";

import { fetchPublishedEvents, type CampusEvent } from "@/lib/api";
import EventCard from "@/Components/Events/EventCard";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  display: "swap",
});

const EVENT_CATEGORIES = [
  "All",
  "Freshers",
  "Farewell",
  "Cultural",
  "Tech Fest",
  "Sports",
  "Workshop",
  "Music",
  "Other",
];

type SortOption =
  | "featured"
  | "price-asc"
  | "price-desc"
  | "spots-desc";

const inputClass =
  "w-full rounded-full border border-[#EADFD5] bg-white px-5 py-3.5 text-sm text-[#24201D] outline-none transition placeholder:text-[#A3978D] focus:border-[#F97316] focus:ring-2 focus:ring-orange-100";

export default function EventsListingPage() {
  const [events, setEvents] = useState<CampusEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sortBy, setSortBy] = useState<SortOption>("featured");

  const refreshEvents = useCallback(async () => {
    setLoading(true);

    try {
      const data = await fetchPublishedEvents({ search, category });
      setEvents(data);
      setError("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load events right now. Please make sure the Backend server is running."
      );
    } finally {
      setLoading(false);
    }
  }, [search, category]);

  useEffect(() => {
    let active = true;

    setLoading(true);

    fetchPublishedEvents({ search, category })
      .then((data) => {
        if (!active) return;

        setEvents(data);
        setError("");
      })
      .catch((err) => {
        if (!active) return;

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load events right now. Please make sure the Backend server is running."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [search, category]);

  const sortedEvents = useMemo(() => {
    const copy = [...events];

    switch (sortBy) {
      case "price-asc":
        return copy.sort((a, b) => a.price - b.price);

      case "price-desc":
        return copy.sort((a, b) => b.price - a.price);

      case "spots-desc":
        return copy.sort(
          (a, b) => b.availableSpots - a.availableSpots
        );

      default:
        return copy.sort(
          (a, b) => Number(b.featured) - Number(a.featured)
        );
    }
  }, [events, sortBy]);

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#FFFCF8] text-[#24201D]">

      {/* Theme Animations */}
      <style>{`
        @keyframes events-rise {
          from {
            opacity: 0;
            transform: translateY(18px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .events-rise {
          animation: events-rise 0.7s cubic-bezier(0.22,1,0.36,1) both;
        }

        @media (prefers-reduced-motion: reduce) {
          .events-rise {
            animation: none;
          }
        }
      `}</style>

      {/* Background Decorations */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 -top-40 h-[550px] w-[550px] rounded-full bg-orange-100/50 blur-3xl"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 top-[850px] h-[450px] w-[450px] rounded-full bg-[#FCEBDD]/50 blur-3xl"
      />

      {/* Hero Section */}
      <section className="relative px-6 pb-12 pt-16 md:px-12 md:pb-16 md:pt-24">
        <div className="mx-auto max-w-7xl">

          {/* Eyebrow */}
          <div className="events-rise flex items-center gap-3">
            <span className="h-px w-9 bg-[#F97316]" />

            <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#C76B34]">
              Xavier&apos;s Insight Events
            </span>
          </div>

          {/* Heading */}
          <div className="events-rise mt-7 max-w-5xl">
            <h1 className={`${display.className} text-5xl font-bold leading-[1.04] tracking-[-0.055em] text-[#24201D] sm:text-6xl md:text-7xl lg:text-[84px]`}>
              Discover.
              <br />
              Experience.
              <span className="text-[#EA580C]"> Celebrate.</span>
            </h1>

            <p className="mt-7 max-w-2xl text-base leading-8 text-[#786A60] md:text-lg">
              From exciting freshers&apos; nights and unforgettable
              farewells to cultural celebrations and tech experiences,
              discover what&apos;s happening around your campus.
            </p>
          </div>

          {/* Hero Information */}
          <div className="events-rise mt-9 flex flex-wrap items-center gap-x-7 gap-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#786A60]">
              <span className="h-2 w-2 rounded-full bg-[#F97316]" />
              Campus Experiences
            </div>

            <div className="flex items-center gap-2 text-xs font-semibold text-[#786A60]">
              <span className="h-2 w-2 rounded-full bg-[#F97316]" />
              Events & Celebrations
            </div>

            <div className="flex items-center gap-2 text-xs font-semibold text-[#786A60]">
              <span className="h-2 w-2 rounded-full bg-[#F97316]" />
              Instant Registration
            </div>
          </div>

          {/* Decorative Hero Bottom */}
          <div className="mt-12 flex items-center gap-4 border-t border-[#EADFD5] pt-5">
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#B65B27]">
              Explore what's next
            </span>

            <div className="h-px flex-1 bg-[#EADFD5]" />

            <span className="text-lg text-[#F97316]">↓</span>
          </div>
        </div>
      </section>

      {/* Events Explorer */}
      <section className="relative mx-auto max-w-7xl px-6 pb-16 md:px-12">

        {/* Section Heading */}
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C76B34]">
              THE EVENT COLLECTION
            </p>

            <h2 className={`${display.className} mt-2 text-3xl font-bold tracking-tight text-[#24201D] sm:text-4xl`}>
              Find Your Next Experience<span className="text-[#EA580C]">.</span>
            </h2>

            <p className="mt-2 text-sm leading-7 text-[#88786B]">
              Explore events, discover new experiences and reserve your pass.
            </p>
          </div>

          {!loading && !error && (
            <div className="inline-flex items-center gap-2 rounded-full border border-[#EADFD5] bg-white px-4 py-2 text-xs font-semibold text-[#786A60]">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              {sortedEvents.length}{" "}
              {sortedEvents.length === 1 ? "Event" : "Events"} Found
            </div>
          )}
        </div>

        {/* Search and Sort */}
        <div className="mt-8 rounded-[28px] border border-[#F0E4DA] bg-white/85 p-4 shadow-sm sm:p-5">
          <div className="flex flex-col gap-3 md:flex-row">

            {/* Search */}
            <div className="relative flex-1">
              <span className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-lg text-[#A3978D]">
                ⌕
              </span>

              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search events, freshers, farewells, or venues..."
                aria-label="Search events"
                className={`${inputClass} pl-12`}
              />
            </div>

            {/* Sort */}
            <div className="relative w-full md:w-64">
              <select
                value={sortBy}
                onChange={(e) =>
                  setSortBy(e.target.value as SortOption)
                }
                aria-label="Sort events"
                className="w-full appearance-none rounded-full border border-[#EADFD5] bg-[#FFFCF8] px-5 py-3.5 pr-11 text-sm font-semibold text-[#50443B] outline-none transition focus:border-[#F97316] focus:ring-2 focus:ring-orange-100"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Pass Price: Low to High</option>
                <option value="price-desc">Pass Price: High to Low</option>
                <option value="spots-desc">Most Spots Available</option>
              </select>

              <span className="pointer-events-none absolute right-5 top-1/2 -translate-y-1/2 text-xs text-[#8B7A6D]">
                ▼
              </span>
            </div>
          </div>

          {/* Categories */}
          <div className="mt-5 border-t border-[#F0E4DA] pt-5">
            <div className="mb-3 flex items-center justify-between gap-3">
              <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#9A887A]">
                Browse by Category
              </span>

              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setCategory("All");
                }}
                className="text-[11px] font-semibold text-[#C76B34] transition hover:text-[#EA580C]"
              >
                Clear Filters
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {EVENT_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={category === cat}
                  onClick={() => setCategory(cat)}
                  className={`rounded-full px-4 py-2.5 text-xs font-semibold transition duration-300 ${
                    category === cat
                      ? "bg-[#F97316] text-white shadow-md shadow-orange-500/20"
                      : "border border-[#EADFD5] bg-[#FFFCF8] text-[#786A60] hover:border-[#F97316] hover:bg-orange-50 hover:text-[#C2410C]"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div
            role="alert"
            className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700"
          >
            <div>
              <p className="font-semibold">Something went wrong</p>
              <p className="mt-1 text-xs leading-6">{error}</p>
            </div>

            <button
              type="button"
              onClick={refreshEvents}
              disabled={loading}
              className="rounded-full bg-red-100 px-5 py-2.5 text-xs font-bold text-red-700 transition hover:bg-red-200 disabled:opacity-50"
            >
              {loading ? "Retrying..." : "Try Again →"}
            </button>
          </div>
        )}

        {/* Loading Skeleton */}
        {loading ? (
          <div className="mt-9 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((idx) => (
              <div
                key={idx}
                className="overflow-hidden rounded-[28px] border border-[#F0E4DA] bg-white p-3"
              >
                <div className="aspect-[16/10] animate-pulse rounded-2xl bg-orange-100" />

                <div className="space-y-3 p-4">
                  <div className="h-3 w-24 animate-pulse rounded-full bg-orange-100" />
                  <div className="h-6 w-4/5 animate-pulse rounded-lg bg-orange-100" />
                  <div className="h-3 w-full animate-pulse rounded-full bg-orange-50" />
                  <div className="h-3 w-2/3 animate-pulse rounded-full bg-orange-50" />
                  <div className="mt-5 h-11 w-full animate-pulse rounded-full bg-orange-100" />
                </div>
              </div>
            ))}
          </div>
        ) : sortedEvents.length === 0 ? (

          /* Empty State */
          <div className="mt-9 rounded-[30px] border border-dashed border-[#E6D5C7] bg-white/70 px-6 py-20 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-orange-50 text-3xl text-[#F97316]">
              ✦
            </div>

            <h3 className={`${display.className} mt-6 text-2xl font-bold text-[#24201D]`}>
              No matching events found
            </h3>

            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-[#88786B]">
              We couldn't find any events matching your current
              search or category. Try exploring another category.
            </p>

            <button
              type="button"
              onClick={() => {
                setSearch("");
                setCategory("All");
              }}
              className="mt-7 inline-flex min-h-12 items-center justify-center rounded-full bg-[#F97316] px-7 text-sm font-bold text-white shadow-lg shadow-orange-500/20 transition hover:-translate-y-0.5 hover:bg-[#FB8A3C]"
            >
              Show All Events →
            </button>
          </div>

        ) : (

          /* Events Grid */
          <div className="mt-9">
            <div className="mb-5 flex items-center justify-between">
              <p className="text-xs font-medium text-[#88786B]">
                Showing{" "}
                <span className="font-bold text-[#302821]">
                  {sortedEvents.length}
                </span>{" "}
                {sortedEvents.length === 1 ? "experience" : "experiences"}
              </p>

              <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#B65B27]">
                SOCIAL INSIGHT
              </span>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {sortedEvents.map((event) => (
                <EventCard
                  key={event.id}
                  event={event}
                />
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Bottom CTA */}
      <section className="relative mx-6 mb-12 overflow-hidden rounded-[30px] border border-[#F1DCCB] bg-gradient-to-br from-[#FCEBDD] via-[#FFF0E3] to-[#F8E2D0] px-6 py-14 text-center md:mx-12 md:px-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full border-[30px] border-white/30"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full border-[30px] border-white/30"
        />

        <div className="relative mx-auto max-w-2xl">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#B65B27]">
            MORE THAN JUST EVENTS
          </p>

          <h2 className={`${display.className} mt-4 text-3xl font-bold tracking-tight text-[#24201D] md:text-5xl`}>
            Every Moment.
            <br />
            <span className="text-[#EA580C]">A New Memory.</span>
          </h2>

          <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-[#78685D]">
            Discover campus life, connect with people and make
            every experience worth remembering.
          </p>
        </div>
      </section>

      {/* Footer Label */}
      <footer className="relative mx-auto max-w-7xl border-t border-[#EADFD5] px-6 py-7 md:px-12">
        <p className="text-center text-[10px] font-semibold tracking-[0.2em] text-[#9A887A]">
          SOCIAL INSIGHT · CAMPUS LIFE · TRIPS · EXPERIENCES
        </p>
      </footer>
    </main>
  );
}
