"use client";

import { useEffect, useState } from "react";
import { Bricolage_Grotesque } from "next/font/google";
import { fetchPublishedInternships, type Internship } from "@/lib/api";
import InternshipCard from "@/Components/Internships/InternshipCard";

const display = Bricolage_Grotesque({ subsets: ["latin"], display: "swap" });
const TYPES = ["All", "Internship", "Full-Time Job", "Part-Time Job", "Campus Role"];
const WORK_MODES = ["All", "Hybrid", "On-site", "Remote"];

export default function InternshipsListingPage() {
  const [internships, setInternships] = useState<Internship[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [opportunityType, setOpportunityType] = useState("All");
  const [workMode, setWorkMode] = useState("All");

  useEffect(() => {
    let active = true;
    fetchPublishedInternships({ search, opportunityType, workMode })
      .then((data) => {
        if (active) {
          setInternships(data);
          setError("");
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Unable to load opportunities."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [search, opportunityType, workMode]);

  return (
    <div className="min-h-screen bg-[#FFFCF8] text-[#24201D]">
      <section className="border-b border-orange-100 bg-gradient-to-b from-orange-50/60 to-[#FFFCF8] px-6 py-16 md:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="flex items-center gap-3">
            <span className="h-px w-8 bg-[#F97316]" />
            <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#EA580C]">
              Xavier&apos;s Insight Careers
            </span>
          </div>

          <h1 className={`${display.className} mt-4 max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl`}>
            Internships &amp; Job Opportunities
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#6B6058]">
            Browse verified internships, part-time campus roles, and full-time job openings and apply in under a minute.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search role, company, or city..."
              className="w-full rounded-full border border-orange-200 bg-white px-5 py-3 text-sm outline-none focus:border-[#F97316] sm:max-w-md"
            />

            <select
              value={workMode}
              onChange={(e) => setWorkMode(e.target.value)}
              className="rounded-full border border-orange-200 bg-white px-5 py-3 text-sm text-[#24201D] outline-none focus:border-[#F97316]"
            >
              {WORK_MODES.map((m) => (
                <option key={m} value={m}>
                  {m === "All" ? "All Work Modes" : m}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            {TYPES.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setOpportunityType(t)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                  opportunityType === t
                    ? "bg-[#F97316] text-white"
                    : "border border-orange-200 bg-white text-[#75665B] hover:border-[#F97316] hover:text-[#EA580C]"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-12 md:px-12">
        {error && (
          <div className="mb-8 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-96 animate-pulse rounded-3xl bg-orange-50" />
            ))}
          </div>
        ) : internships.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-orange-200 bg-white p-14 text-center">
            <h2 className="text-xl font-bold text-[#24201D]">
              No matching roles found
            </h2>
            <p className="mt-2 text-sm text-[#75665B]">
              Try clearing your search or switching filters.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {internships.map((item) => (
              <InternshipCard key={item.id} internship={item} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
