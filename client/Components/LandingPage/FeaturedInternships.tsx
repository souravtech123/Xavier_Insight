"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bricolage_Grotesque } from "next/font/google";
import { fetchPublishedInternships, type Internship } from "@/lib/api";
import InternshipCard from "@/Components/Internships/InternshipCard";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  display: "swap",
});

const button =
  "group inline-flex min-h-12 items-center justify-center gap-3 rounded-full px-6 text-sm font-semibold transition duration-300 motion-safe:hover:-translate-y-0.5";

export default function FeaturedInternships() {
  const [internships, setInternships] = useState<Internship[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchPublishedInternships()
      .then((data) => {
        if (active) setInternships(data.slice(0, 3));
      })
      .catch(() => {
        if (active) setInternships([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="relative isolate overflow-hidden border-t border-orange-100 bg-[#FFFCF8] px-6 py-20 text-[#24201D] md:px-12 md:py-24">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col justify-between gap-8 sm:flex-row sm:items-end">
          <div>
            <div className="flex items-center gap-3">
              <span className="h-px w-8 bg-[#F97316]" />
              <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#EA580C]">
                Internships &amp; Campus Careers
              </span>
            </div>

            <h2
              className={`${display.className} mt-4 max-w-3xl text-4xl font-bold leading-[1.05] tracking-[-0.04em] sm:text-5xl`}
            >
              Launch Your Career.
              <span className="block text-[#EA580C]">
                Internships &amp; Job Openings.
              </span>
            </h2>

            <p className="mt-4 max-w-xl text-base leading-8 text-[#6B6058]">
              Apply directly to verified internships, part-time campus roles,
              and full-time job opportunities curated for students.
            </p>
          </div>

          <Link
            href="/internships"
            className={`${button} shrink-0 border border-orange-300 bg-white/80 hover:border-[#F97316] hover:bg-orange-50`}
          >
            Explore All Roles
            <span className="transition-transform duration-300 group-hover:translate-x-1">
              →
            </span>
          </Link>
        </div>

        {loading ? (
          <div className="mt-12 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-96 animate-pulse rounded-3xl border border-orange-100 bg-white/70"
              />
            ))}
          </div>
        ) : internships.length === 0 ? (
          <div className="mt-12 rounded-3xl border border-orange-200 bg-white/70 px-6 py-14 text-center">
            <h3 className={`${display.className} text-2xl font-bold`}>
              New Opportunities Coming Soon
            </h3>
            <p className="mx-auto mt-3 max-w-lg text-sm text-[#6B6058]">
              Check back soon for fresh internships and campus job openings.
            </p>
          </div>
        ) : (
          <div className="mt-12 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
            {internships.map((item) => (
              <InternshipCard key={item.id} internship={item} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
