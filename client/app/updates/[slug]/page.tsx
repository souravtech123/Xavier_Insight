import { Suspense } from "react";
import UpdateDetailLoader from "@/Components/Updates/UpdateDetailLoader";

function UpdateDetailSkeleton() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-12 md:px-12">
      <div className="h-6 w-48 animate-pulse rounded-lg bg-neutral-900" />
      <div className="mt-6 h-80 animate-pulse rounded-3xl bg-neutral-900" />
      <div className="mt-8 h-96 animate-pulse rounded-3xl bg-neutral-900" />
    </div>
  );
}

export default function UpdateDetailPage({
  params,
}: PageProps<"/updates/[slug]">) {
  return (
    <Suspense fallback={<UpdateDetailSkeleton />}>
      <UpdateDetailLoader paramsPromise={params} />
    </Suspense>
  );
}
