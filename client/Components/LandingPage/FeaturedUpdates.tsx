
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bricolage_Grotesque } from "next/font/google";
import { fetchPublishedUpdates, type CollegeUpdate } from "@/lib/api";
import UpdateCard from "@/Components/Updates/UpdateCard";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  display: "swap",
});

const enter =
  "motion-safe:animate-[hero-rise_0.8s_cubic-bezier(0.22,1,0.36,1)_both]";

const button =
  "group inline-flex min-h-12 items-center justify-center gap-3 rounded-full px-6 text-sm font-semibold transition duration-300 motion-safe:hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C2410C] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFFCF8]";

export default function FeaturedUpdates() {
  const [updates, setUpdates] = useState<CollegeUpdate[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    fetchPublishedUpdates({ limit: 3 })
      .then((data) => {
        if (active) setUpdates(data);
      })
      .catch(() => {
        if (active) setUpdates([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="relative isolate overflow-hidden border-t border-orange-100 bg-[#FFFCF8] px-6 py-20 text-[#24201D] md:px-12 md:py-28">

      <style>{`
        @keyframes hero-rise {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: none;
          }
        }
      `}</style>

      {/* Decorative Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute -right-40 top-0 h-[420px] w-[420px] rounded-full bg-orange-200/30 blur-3xl" />

        <div className="absolute -bottom-64 -left-40 h-[600px] w-[600px] rounded-full border border-orange-300/30">
          <div className="absolute inset-[15%] rounded-full border border-orange-300/40" />
          <div className="absolute inset-[30%] rounded-full border border-orange-400/30" />
          <div className="absolute inset-[43%] rounded-full bg-gradient-to-br from-orange-300/30 to-orange-100/10" />
        </div>
      </div>

      <div className="mx-auto max-w-7xl">

        {/* Section Header */}
        <div className="flex flex-col justify-between gap-8 sm:flex-row sm:items-end">

          <div>
            <div className={`${enter} flex items-center gap-3`}>
              <span className="h-px w-8 bg-[#F97316]" />
              <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#EA580C]">
                St. Xavier&apos;s College Updates &amp; Notices
              </span>
            </div>

            <h2
              className={`${display.className} ${enter} mt-5 max-w-3xl text-4xl font-bold leading-[1.05] tracking-[-0.04em] [animation-delay:100ms] sm:text-5xl md:text-6xl`}
            >
              Stay Informed.
              <span className="block text-[#EA580C]">
                Stay Connected.
              </span>
            </h2>

            <p className={`${enter} mt-5 max-w-xl text-base leading-8 text-[#6B6058] [animation-delay:200ms]`}>
              Important college announcements, official notices and
              circulars — everything happening on your campus, in one place.
            </p>
          </div>

          <Link
            href="/updates"
            className={`${button} ${enter} shrink-0 border border-orange-300 bg-white/70 hover:border-[#F97316] hover:bg-orange-50 [animation-delay:300ms]`}
          >
            View All Notices
            <span className="transition-transform duration-300 group-hover:translate-x-1">
              →
            </span>
          </Link>
        </div>

        {/* Updates Content */}
        {loading ? (
          <div className="mt-14 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-96 animate-pulse rounded-3xl border border-orange-100 bg-white/70"
              />
            ))}
          </div>
        ) : updates.length === 0 ? (
          <div className="mt-14 rounded-3xl border border-orange-200 bg-white/70 px-6 py-16 text-center shadow-sm">
            <h3 className={`${display.className} text-3xl font-bold`}>
              All caught up!
            </h3>

            <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-[#6B6058]">
              No active notices right now. Visit the St. Xavier&apos;s
              College Updates board to check archived circulars.
            </p>

            <Link
              href="/updates"
              className={`${button} mt-7 bg-[#F97316] text-white shadow-lg shadow-orange-500/20 hover:bg-[#EA580C]`}
            >
              Open Notice Board
              <span>→</span>
            </Link>
          </div>
        ) : (
          <div className="mt-14 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
            {updates.map((update) => (
              <UpdateCard key={update.id} update={update} />
            ))}
          </div>
        )}

        {/* Bottom Signature */}
        <div className="mt-16 flex items-center justify-between border-t border-orange-200/70 pt-6">
          <p className="text-[10px] font-semibold tracking-[0.2em] text-[#7C6A5C] sm:text-xs">
            ANNOUNCEMENTS · NOTICES · CAMPUS LIFE
          </p>

          <span className="h-2 w-2 rounded-full bg-[#F97316]" />
        </div>

      </div>
    </section>
  );
}
