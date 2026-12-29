"use client";

import { Suspense, use, useEffect, useState } from "react";
import Link from "next/link";
import UpdateForm from "@/components/UpdateForm";
import { fetchUpdate, type CollegeUpdate } from "@/lib/api";

function EditUpdateSkeleton() {
  return (
    <div className="space-y-4">
      <div className="h-10 w-64 animate-pulse rounded-xl bg-neutral-900" />
      <div className="h-96 animate-pulse rounded-3xl bg-neutral-900" />
    </div>
  );
}

function EditUpdateLoader({
  paramsPromise,
}: {
  paramsPromise: Promise<{ id: string }>;
}) {
  const { id } = use(paramsPromise);
  const [notice, setNotice] = useState<CollegeUpdate | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetchUpdate(id)
      .then((data) => {
        if (!active) return;
        setNotice(data);
        setError("");
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Failed to load notice.");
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
    return <EditUpdateSkeleton />;
  }

  if (error || !notice) {
    return (
      <div className="rounded-3xl border border-red-500/30 bg-red-500/10 p-8 text-center">
        <h2 className="text-xl font-bold text-white">Unable to Load Notice</h2>
        <p className="mt-2 text-sm text-red-200">{error || "Notice not found."}</p>
        <Link
          href="/updates"
          className="mt-5 inline-flex rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-neutral-950"
        >
          Back to Updates Manager
        </Link>
      </div>
    );
  }

  return <UpdateForm mode="edit" initialUpdate={notice} />;
}

export default function EditUpdatePage({
  params,
}: PageProps<"/updates/[id]/edit">) {
  return (
    <Suspense fallback={<EditUpdateSkeleton />}>
      <EditUpdateLoader paramsPromise={params} />
    </Suspense>
  );
}
