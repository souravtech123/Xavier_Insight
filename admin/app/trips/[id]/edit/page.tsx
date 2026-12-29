
"use client";

import { Suspense, use, useEffect, useState } from "react";
import Link from "next/link";
import { Bricolage_Grotesque } from "next/font/google";
import TripForm from "@/components/TripForm";
import { fetchTrip, type Trip } from "@/lib/api";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  display: "swap",
});

function EditTripSkeleton() {
  return (
    <div className={`${display.className} space-y-8`}>
      <div className="space-y-3">
        <div className="h-3 w-32 animate-pulse rounded-full bg-orange-100" />
        <div className="h-10 w-64 animate-pulse rounded-xl bg-orange-100" />
        <div className="h-4 w-80 max-w-full animate-pulse rounded-lg bg-orange-50" />
      </div>

      <div className="rounded-3xl border border-orange-200/70 bg-white/90 p-6 shadow-sm sm:p-8">
        <div className="h-6 w-48 animate-pulse rounded-lg bg-orange-100" />
        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          {Array.from({ length: 8 }).map((_, index) => (
            <div key={index} className="space-y-2">
              <div className="h-3 w-24 animate-pulse rounded bg-orange-100" />
              <div className="h-12 animate-pulse rounded-xl bg-[#FFF9F3]" />
            </div>
          ))}
        </div>
      </div>

      <div className="h-64 animate-pulse rounded-3xl border border-orange-200/70 bg-white/90" />
      <div className="h-80 animate-pulse rounded-3xl border border-orange-200/70 bg-white/90" />
    </div>
  );
}

function EditTripLoader({
  paramsPromise,
}: {
  paramsPromise: Promise<{ id: string }>;
}) {
  const { id } = use(paramsPromise);

  const [trip, setTrip] = useState<Trip | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    fetchTrip(id)
      .then((data) => {
        if (!active) return;
        setTrip(data);
        setError("");
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Failed to load trip."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return <EditTripSkeleton />;
  }

  if (error || !trip) {
    return (
      <div
        className={`${display.className} relative isolate overflow-hidden rounded-3xl border border-orange-200/70 bg-white/90 px-6 py-16 text-center shadow-[0_12px_40px_rgba(124,74,35,0.06)] sm:px-10`}
      >
        {/* Decorative glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-24 -z-10 h-64 w-64 rounded-full bg-orange-100/70 blur-3xl"
        />

        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-50 text-3xl">
          !
        </div>

        <p className="mt-6 text-xs font-bold uppercase tracking-[0.2em] text-[#C2410C]">
          Something went wrong
        </p>

        <h2 className="mt-3 text-2xl font-bold tracking-tight text-[#24201D] sm:text-3xl">
          Unable to Load Trip
        </h2>

        <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-[#7C6A5C]">
          {error || "Trip not found."}
        </p>

        <Link
          href="/"
          className="group mt-8 inline-flex min-h-12 items-center justify-center gap-3 rounded-full bg-[#F97316] px-7 text-sm font-semibold text-white shadow-lg shadow-orange-500/20 transition duration-300 hover:-translate-y-0.5 hover:bg-[#EA580C]"
        >
          Back to Trips Manager
          <span className="transition-transform duration-300 group-hover:-translate-x-1">
            ←
          </span>
        </Link>
      </div>
    );
  }

  return <TripForm mode="edit" initialTrip={trip} />;
}

export default function EditTripPage({
  params,
}: PageProps<"/trips/[id]/edit">) {
  return (
    <Suspense fallback={<EditTripSkeleton />}>
      <EditTripLoader paramsPromise={params} />
    </Suspense>
  );
}
