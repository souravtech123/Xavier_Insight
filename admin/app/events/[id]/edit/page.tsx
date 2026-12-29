"use client";

import { Suspense, use, useEffect, useState } from "react";
import Link from "next/link";
import EventForm from "@/components/EventForm";
import { fetchEvent, type CampusEvent } from "@/lib/api";

function EditEventSkeleton() {
  return (
    <div className="space-y-4">
      <div className="h-10 w-64 animate-pulse rounded-xl bg-neutral-900" />
      <div className="h-96 animate-pulse rounded-3xl bg-neutral-900" />
    </div>
  );
}

function EditEventLoader({
  paramsPromise,
}: {
  paramsPromise: Promise<{ id: string }>;
}) {
  const { id } = use(paramsPromise);
  const [event, setEvent] = useState<CampusEvent | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetchEvent(id)
      .then((data) => {
        if (!active) return;
        setEvent(data);
        setError("");
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Failed to load event.");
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
    return <EditEventSkeleton />;
  }

  if (error || !event) {
    return (
      <div className="rounded-3xl border border-red-500/30 bg-red-500/10 p-8 text-center">
        <h2 className="text-xl font-bold text-white">Unable to Load Event</h2>
        <p className="mt-2 text-sm text-red-200">{error || "Event not found."}</p>
        <Link
          href="/events"
          className="mt-5 inline-flex rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-neutral-950"
        >
          Back to Events Manager
        </Link>
      </div>
    );
  }

  return <EventForm mode="edit" initialEvent={event} />;
}

export default function EditEventPage({
  params,
}: PageProps<"/events/[id]/edit">) {
  return (
    <Suspense fallback={<EditEventSkeleton />}>
      <EditEventLoader paramsPromise={params} />
    </Suspense>
  );
}
