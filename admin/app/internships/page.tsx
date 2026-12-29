"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  CONSUMER_BASE_URL,
  deleteInternship,
  fetchInternships,
  fetchStats,
  resolveImageUrl,
  updateInternship,
  type AdminStats,
  type Internship,
} from "@/lib/api";

const TYPES = ["all", "Internship", "Full-Time Job", "Part-Time Job", "Campus Role"];

export default function AdminInternshipsPage() {
  const [internships, setInternships] = useState<Internship[]>([]);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "draft">("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [busyId, setBusyId] = useState<number | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Internship | null>(null);

  const refreshData = useCallback(async () => {
    try {
      const [list, statsData] = await Promise.all([
        fetchInternships({
          status: statusFilter,
          search,
          opportunityType: typeFilter,
        }),
        fetchStats(),
      ]);
      setInternships(list);
      setStats(statsData);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load internships.");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search, typeFilter]);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetchInternships({
        status: statusFilter,
        search,
        opportunityType: typeFilter,
      }),
      fetchStats(),
    ])
      .then(([list, statsData]) => {
        if (!active) return;
        setInternships(list);
        setStats(statsData);
        setError("");
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Failed to load internships.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [statusFilter, search, typeFilter]);

  async function handleToggleStatus(item: Internship) {
    setBusyId(item.id);
    try {
      await updateInternship(item.id, {
        status: item.status === "published" ? "draft" : "published",
      });
      await refreshData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update status.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDeleteConfirmed() {
    if (!confirmDelete) return;
    setBusyId(confirmDelete.id);
    try {
      await deleteInternship(confirmDelete.id);
      setConfirmDelete(null);
      await refreshData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete opportunity.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[#24201D]">
            Internships &amp; Job Opportunities
          </h1>
          <p className="mt-1 text-sm text-[#75665B]">
            Upload internships, part-time roles, and job openings so students and visitors can apply directly.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/internship-applications"
            className="rounded-full border border-orange-200 bg-white px-5 py-3 text-sm font-semibold text-[#7C4A2D] hover:bg-orange-50"
          >
            View Applications
          </Link>
          <Link
            href="/internships/new"
            className="inline-flex items-center gap-2 rounded-full bg-[#F97316] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-orange-500/20 hover:bg-[#EA580C]"
          >
            + Post New Role
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#75665B]">
            Total Roles
          </div>
          <div className="mt-2 text-3xl font-bold text-[#24201D]">
            {stats ? stats.totalInternships : "—"}
          </div>
          <div className="mt-1 text-xs text-[#75665B]">
            {stats ? `${stats.publishedInternships} live` : "Loading..."}
          </div>
        </div>

        <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#75665B]">
            Open Positions
          </div>
          <div className="mt-2 text-3xl font-bold text-[#EA580C]">
            {stats ? stats.totalAvailableOpenings : "—"}
          </div>
          <div className="mt-1 text-xs text-[#75665B]">Available across roles</div>
        </div>

        <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#75665B]">
            Total Applications
          </div>
          <div className="mt-2 text-3xl font-bold text-[#24201D]">
            {stats ? stats.totalInternshipApplications : "—"}
          </div>
          <div className="mt-1 text-xs text-[#75665B]">
            {stats ? `${stats.pendingInternshipApplications} pending review` : "Loading..."}
          </div>
        </div>

        <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#75665B]">
            Hired / Accepted
          </div>
          <div className="mt-2 text-3xl font-bold text-emerald-600">
            {stats ? stats.acceptedInternshipApplications : "—"}
          </div>
          <div className="mt-1 text-xs text-[#75665B]">
            {stats ? `${stats.shortlistedInternshipApplications} shortlisted` : "Loading..."}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-orange-100 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by role, company, or location..."
            className="w-64 rounded-xl border border-orange-200 bg-[#FFFCF8] px-4 py-2.5 text-sm text-[#24201D] outline-none focus:border-[#F97316] sm:w-80"
          />

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="rounded-xl border border-orange-200 bg-[#FFFCF8] px-3.5 py-2.5 text-sm text-[#24201D] outline-none focus:border-[#F97316]"
          >
            {TYPES.map((t) => (
              <option key={t} value={t}>
                {t === "all" ? "All Role Types" : t}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1 rounded-xl border border-orange-200 bg-[#FFFCF8] p-1">
          {(["all", "published", "draft"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold capitalize transition ${
                statusFilter === tab
                  ? "bg-[#F97316] text-white"
                  : "text-[#75665B] hover:text-[#24201D]"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid gap-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-32 animate-pulse rounded-2xl bg-orange-50" />
          ))}
        </div>
      ) : internships.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-orange-200 bg-white p-12 text-center">
          <h3 className="text-lg font-semibold text-[#24201D]">No opportunities found</h3>
          <p className="mt-2 text-sm text-[#75665B]">
            Post your first internship or job opportunity for campus students.
          </p>
          <Link
            href="/internships/new"
            className="mt-5 inline-flex rounded-full bg-[#F97316] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#EA580C]"
          >
            + Post New Role
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {internships.map((item) => {
            const cover = item.images[0] ? resolveImageUrl(item.images[0]) : "";
            const isBusy = busyId === item.id;

            return (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-5 rounded-3xl border border-orange-100 bg-white p-5 shadow-sm sm:flex-row sm:items-center"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <div className="relative h-24 w-full shrink-0 overflow-hidden rounded-2xl bg-orange-50 sm:w-40">
                    {cover ? (
                      <img
                        src={cover}
                        alt={item.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-xs font-semibold text-[#9A887A]">
                        {item.companyName}
                      </div>
                    )}
                    {item.featured && (
                      <span className="absolute left-2 top-2 rounded-full bg-[#F97316] px-2.5 py-0.5 text-[10px] font-bold uppercase text-white">
                        Featured
                      </span>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase ${
                          item.status === "published"
                            ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                            : "bg-amber-50 text-amber-700 ring-1 ring-amber-200"
                        }`}
                      >
                        {item.status}
                      </span>
                      <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#EA580C]">
                        {item.opportunityType}
                      </span>
                      <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] font-medium text-[#75665B]">
                        {item.workMode} · {item.location}
                      </span>
                    </div>

                    <h2 className="text-lg font-bold text-[#24201D]">{item.title}</h2>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#75665B]">
                      <span className="font-semibold text-[#24201D]">{item.companyName}</span>
                      <span>·</span>
                      <span>{item.stipend}</span>
                      <span>·</span>
                      <span>{item.duration}</span>
                      <span>·</span>
                      <span className="font-semibold text-[#EA580C]">
                        {item.availableOpenings} / {item.totalOpenings} openings left
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleToggleStatus(item)}
                    className="rounded-full border border-orange-200 px-3.5 py-2 text-xs font-semibold text-[#75665B] hover:bg-orange-50 disabled:opacity-50"
                  >
                    {item.status === "published" ? "Unpublish" : "Publish"}
                  </button>

                  <a
                    href={`${CONSUMER_BASE_URL}/internships/${item.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full border border-orange-200 px-3.5 py-2 text-xs font-semibold text-[#75665B] hover:border-[#F97316] hover:text-[#EA580C]"
                  >
                    Preview ↗
                  </a>

                  <Link
                    href={`/internships/${item.id}/edit`}
                    className="rounded-full bg-[#24201D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#F97316]"
                  >
                    Edit
                  </Link>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => setConfirmDelete(item)}
                    className="rounded-full border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-100 disabled:opacity-50"
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-orange-100 bg-white p-6 shadow-2xl">
            <h3 className="text-xl font-bold text-[#24201D]">Delete Opportunity?</h3>
            <p className="mt-2 text-sm text-[#75665B]">
              Delete <span className="font-semibold text-[#24201D]">{confirmDelete.title}</span>? All associated applications will also be removed.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="rounded-full border border-orange-200 px-5 py-2 text-sm font-semibold text-[#75665B] hover:bg-orange-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busyId === confirmDelete.id}
                onClick={handleDeleteConfirmed}
                className="rounded-full bg-red-600 px-5 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {busyId === confirmDelete.id ? "Deleting..." : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
