"use client";

import { Suspense, use, useEffect, useState } from "react";
import Link from "next/link";
import AdForm from "@/components/AdForm";
import { fetchAd, type SiteAd } from "@/lib/api";

function EditAdLoader({ paramsPromise }: { paramsPromise: Promise<{ id: string }> }) {
  const { id } = use(paramsPromise);
  const [ad, setAd] = useState<SiteAd | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetchAd(id)
      .then((data) => {
        if (active) {
          setAd(data);
          setError("");
        }
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "Failed to load ad.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return <div className="h-96 animate-pulse rounded-3xl bg-orange-50" />;
  }
  if (error || !ad) {
    return (
      <div className="rounded-3xl border border-red-200 bg-red-50 p-8 text-center">
        <p className="text-sm text-red-700">{error || "Ad not found."}</p>
        <Link
          href="/ads"
          className="mt-4 inline-flex rounded-full bg-[#F97316] px-5 py-2 text-sm font-semibold text-white"
        >
          Back to Ads
        </Link>
      </div>
    );
  }
  return <AdForm mode="edit" initialAd={ad} />;
}

export default function EditAdPage({ params }: PageProps<"/ads/[id]/edit">) {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-3xl bg-orange-50" />}>
      <EditAdLoader paramsPromise={params} />
    </Suspense>
  );
}
