import { Suspense } from "react";
import EventDetailLoader from "@/Components/Events/EventDetailLoader";

function EventDetailSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-12 md:px-12">
      <div className="h-6 w-48 animate-pulse rounded-lg bg-neutral-900" />
      <div className="mt-6 h-[420px] animate-pulse rounded-3xl bg-neutral-900" />
      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        <div className="h-80 animate-pulse rounded-3xl bg-neutral-900 lg:col-span-2" />
        <div className="h-80 animate-pulse rounded-3xl bg-neutral-900" />
      </div>
    </div>
  );
}

export default function EventDetailPage({
  params,
}: PageProps<"/events/[slug]">) {
  return (
    <Suspense fallback={<EventDetailSkeleton />}>
      <EventDetailLoader paramsPromise={params} />
    </Suspense>
  );
}
