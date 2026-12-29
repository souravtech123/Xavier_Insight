import { Suspense } from "react";
import InternshipDetailLoader from "@/Components/Internships/InternshipDetailLoader";

export default function InternshipDetailPage({
  params,
}: PageProps<"/internships/[slug]">) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-6 py-12 md:px-12">
          <div className="h-80 animate-pulse rounded-3xl bg-orange-50" />
        </div>
      }
    >
      <InternshipDetailLoader paramsPromise={params} />
    </Suspense>
  );
}
