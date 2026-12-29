"use client";

import { Suspense, use, useEffect, useState } from "react";
import Link from "next/link";
import InternshipForm from "@/components/InternshipForm";
import { fetchInternship, type Internship } from "@/lib/api";

function EditSkeleton() {
  return (
    <div className="space-y-4">
      <div className="h-10 w-64 animate-pulse rounded-xl bg-orange-50" />
      <div className="h-96 animate-pulse rounded-3xl bg-orange-50" />
    </div>
  );
}

function EditInternshipLoader({
  paramsPromise,
}: {
  paramsPromise: Promise<{ id: string }>;
}) {
  const { id } = use(paramsPromise);
  const [item, setItem] = useState<Internship | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetchInternship(id)
      .then((data) => {
        if (!active) return;
        setItem(data);
        setError("");
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Failed to load role.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  if (loading) return <EditSkeleton />;
  if (error || !item) {
    return (
      <div className="rounded-3xl border border-red-200 bg-red-50 p-8 text-center">
        <h2 className="text-xl font-bold text-[#24201D]">Unable to Load Role</h2>
        <p className="mt-2 text-sm text-red-700">{error || "Opportunity not found."}</p>
        <Link
          href="/internships"
          className="mt-5 inline-flex rounded-full bg-[#F97316] px-5 py-2.5 text-sm font-semibold text-white"
        >
          Back to Internships
        </Link>
      </div>
    );
  }

  return <InternshipForm mode="edit" initialInternship={item} />;
}

export default function EditInternshipPage({
  params,
}: PageProps<"/internships/[id]/edit">) {
  return (
    <Suspense fallback={<EditSkeleton />}>
      <EditInternshipLoader paramsPromise={params} />
    </Suspense>
  );
}
