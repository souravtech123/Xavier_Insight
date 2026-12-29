
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { fetchPublishedTrips, type Trip } from "@/lib/api";
import TripCard from "@/Components/Trips/TripCard";

const CATEGORIES = [
  "All",
  "Adventure",
  "Mountain",
  "Beach",
  "Heritage",
  "Camping",
  "Weekend",
  "Cultural",
];

type SortOption = "featured" | "price-asc" | "price-desc" | "seats-desc";

export default function TripsListingPage() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sortBy, setSortBy] = useState<SortOption>("featured");

  const refreshTrips = useCallback(async () => {
    setLoading(true);

    try {
      const data = await fetchPublishedTrips({ search, category });
      setTrips(data);
      setError("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load trips right now. Please make sure the Backend server is running."
      );
    } finally {
      setLoading(false);
    }
  }, [search, category]);

  useEffect(() => {
    let active = true;

    setLoading(true);

    fetchPublishedTrips({ search, category })
      .then((data) => {
        if (!active) return;
        setTrips(data);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load trips right now. Please make sure the Backend server is running."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [search, category]);

  const sortedTrips = useMemo(() => {
    const copy = [...trips];

    switch (sortBy) {
      case "price-asc":
        return copy.sort((a, b) => a.price - b.price);

      case "price-desc":
        return copy.sort((a, b) => b.price - a.price);

      case "seats-desc":
        return copy.sort(
          (a, b) => b.availableSeats - a.availableSeats
        );

      default:
        return copy;
    }
  }, [trips, sortBy]);

  return (
    <main className="min-h-screen overflow-hidden bg-[#FFFCF8] text-[#24201D]">
      {/* Hero Section */}
      <section className="relative border-b border-[#EDE5DC] bg-gradient-to-b from-[#FFF8EF] via-[#FFFCF8] to-[#FFFCF8] px-6 py-16 md:px-12 md:py-20">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#F97316]/[0.07] blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 left-0 h-64 w-64 rounded-full bg-[#FDBA74]/[0.10] blur-3xl" />

        <div className="relative mx-auto max-w-7xl">
          <div className="flex items-center gap-3">
            <span className="h-px w-8 bg-[#F97316]" />
            <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#F97316]">
              Xavier&apos;s Insight Travel
            </span>
          </div>

          <h1 className="mt-5 max-w-3xl font-[family-name:var(--font-bricolage)] text-4xl font-bold leading-[1.1] tracking-tight text-[#24201D] sm:text-5xl md:text-6xl">
            Curated Trips &amp; Campus{" "}
            <span className="text-[#F97316]">Expeditions.</span>
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-8 text-[#786A60] md:text-lg">
            Discover new destinations, explore exciting experiences, and
            make unforgettable memories. Your next adventure starts here.
          </p>

          {/* Search and Sort */}
          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-md">
              <svg
                className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9A8C80]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-4-4" />
              </svg>

              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search destinations, trips, or experiences..."
                className="w-full rounded-full border border-[#E9DED3] bg-white/90 py-3.5 pl-11 pr-5 text-sm text-[#24201D] shadow-[0_4px_20px_rgba(80,50,20,0.04)] outline-none transition placeholder:text-[#A99B90] focus:border-[#F97316] focus:ring-4 focus:ring-[#F97316]/10"
              />
            </div>

            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as SortOption)
              }
              className="rounded-full border border-[#E9DED3] bg-white px-5 py-3.5 text-sm font-medium text-[#51463E] outline-none transition focus:border-[#F97316] focus:ring-4 focus:ring-[#F97316]/10"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="seats-desc">Most Seats Available</option>
            </select>
          </div>

          {/* Category Filters */}
          <div className="mt-6 flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-full px-5 py-2.5 text-xs font-semibold transition-all duration-200 ${
                  category === cat
                    ? "bg-[#F97316] text-white shadow-[0_4px_12px_rgba(249,115,22,0.20)]"
                    : "border border-[#E9DED3] bg-white/70 text-[#786A60] hover:border-[#F97316]/50 hover:bg-[#FFF3E8] hover:text-[#D85D0B]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Trips Section */}
      <section className="mx-auto max-w-7xl px-6 py-12 md:px-12 md:py-16">
        {/* Section Heading */}
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#F97316]">
              Explore & Discover
            </span>

            <h2 className="mt-2 font-[family-name:var(--font-bricolage)] text-2xl font-bold tracking-tight text-[#24201D] md:text-3xl">
              Find Your Next Adventure
            </h2>

            <p className="mt-2 text-sm text-[#8A7C71]">
              Handpicked experiences for your next getaway.
            </p>
          </div>

          {!loading && !error && (
            <span className="rounded-full border border-[#EDE3D9] bg-white px-4 py-2 text-xs font-semibold text-[#786A60]">
              {sortedTrips.length}{" "}
              {sortedTrips.length === 1 ? "Trip" : "Trips"} Available
            </span>
          )}
        </div>

        {/* Error State */}
        {error && (
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
            <span>{error}</span>

            <button
              type="button"
              onClick={refreshTrips}
              className="rounded-full bg-red-100 px-5 py-2 text-xs font-bold text-red-700 transition hover:bg-red-200"
            >
              Retry
            </button>
          </div>
        )}

        {/* Loading State */}
        {loading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((idx) => (
              <div
                key={idx}
                className="h-[420px] animate-pulse rounded-3xl border border-[#EDE3D9] bg-white shadow-[0_8px_30px_rgba(80,50,20,0.04)]"
              />
            ))}
          </div>
        ) : sortedTrips.length === 0 && !error ? (
          /* Empty State */
          <div className="rounded-3xl border border-dashed border-[#E5D8CA] bg-white/70 px-6 py-20 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FFF0E3] text-[#F97316]">
              <svg
                className="h-8 w-8"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
              >
                <path d="M3 11.5 12 4l9 7.5" />
                <path d="M5.5 10v9.5h13V10" />
                <path d="M9 19.5v-6h6v6" />
              </svg>
            </div>

            <h2 className="mt-6 font-[family-name:var(--font-bricolage)] text-2xl font-bold text-[#24201D]">
              No matching trips found
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#8A7C71]">
              We couldn&apos;t find any trips matching your search.
              Try another destination or explore all available trips.
            </p>

            <button
              type="button"
              onClick={() => {
                setSearch("");
                setCategory("All");
              }}
              className="mt-7 rounded-full bg-[#F97316] px-7 py-3 text-sm font-bold text-white shadow-[0_5px_15px_rgba(249,115,22,0.18)] transition hover:bg-[#EA680F] hover:shadow-[0_7px_20px_rgba(249,115,22,0.25)]"
            >
              Explore All Trips
            </button>
          </div>
        ) : !error ? (
          /* Trips Grid */
          <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
            {sortedTrips.map((trip) => (
              <TripCard key={trip.id} trip={trip} />
            ))}
          </div>
        ) : null}
      </section>

      {/* Bottom CTA */}
      {!loading && !error && sortedTrips.length > 0 && (
        <section className="mx-auto max-w-7xl px-6 pb-16 md:px-12">
          <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#FFF0E3] via-[#FFF7EF] to-[#FFE8D5] px-7 py-10 md:px-12 md:py-12">
            <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full bg-[#F97316]/10 blur-3xl" />

            <div className="relative">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#E96B19]">
                Your Journey Awaits
              </span>

              <h2 className="mt-3 max-w-2xl font-[family-name:var(--font-bricolage)] text-2xl font-bold leading-tight text-[#24201D] md:text-3xl">
                Life is better when you explore something new.
              </h2>

              <p className="mt-3 max-w-xl text-sm leading-7 text-[#786A60]">
                Find your people, discover new places, and create
                memories worth sharing.
              </p>
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
