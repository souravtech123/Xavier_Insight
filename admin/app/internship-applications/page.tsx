"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  deleteInternshipApplication,
  fetchInternshipApplications,
  resolveImageUrl,
  updateInternshipApplicationStatus,
  type InternshipApplication,
} from "@/lib/api";

const STATUSES = ["all", "pending", "shortlisted", "accepted", "rejected"] as const;

export default function AdminInternshipApplicationsPage() {
  const [applications, setApplications] = useState<InternshipApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [busyId, setBusyId] = useState<number | null>(null);

  const refreshData = useCallback(async () => {
    try {
      const list = await fetchInternshipApplications({ status: statusFilter });
      setApplications(list);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load applications.");
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    let active = true;
    fetchInternshipApplications({ status: statusFilter })
      .then((list) => {
        if (active) {
          setApplications(list);
          setError("");
        }
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Failed to load applications.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [statusFilter]);

  async function handleStatusChange(
    app: InternshipApplication,
    nextStatus: InternshipApplication["status"]
  ) {
    setBusyId(app.id);
    try {
      await updateInternshipApplicationStatus(app.id, nextStatus);
      await refreshData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update status.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(id: number) {
    setBusyId(id);
    try {
      await deleteInternshipApplication(id);
      await refreshData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete application.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[#24201D]">
            Internship &amp; Job Applications
          </h1>
          <p className="mt-1 text-sm text-[#75665B]">
            Review student and candidate applications, inspect resumes/portfolios, and shortlist or accept applicants.
          </p>
        </div>

        <Link
          href="/internships"
          className="rounded-full border border-orange-200 bg-white px-5 py-2.5 text-sm font-semibold text-[#7C4A2D] hover:bg-orange-50"
        >
          Manage Roles →
        </Link>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-1 rounded-2xl border border-orange-100 bg-white p-2 shadow-sm">
        {STATUSES.map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold capitalize transition ${
              statusFilter === st
                ? "bg-[#F97316] text-white"
                : "text-[#75665B] hover:bg-orange-50 hover:text-[#24201D]"
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-32 animate-pulse rounded-2xl bg-orange-50" />
          ))}
        </div>
      ) : applications.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-orange-200 bg-white p-12 text-center">
          <h3 className="text-lg font-semibold text-[#24201D]">No applications yet</h3>
          <p className="mt-2 text-sm text-[#75665B]">
            Applications submitted on the student portal will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {applications.map((app) => {
            const isBusy = busyId === app.id;
            const resumeHref = app.resumeUrl ? resolveImageUrl(app.resumeUrl) : "";

            return (
              <div
                key={app.id}
                className="flex flex-col justify-between gap-4 rounded-3xl border border-orange-100 bg-white p-5 shadow-sm lg:flex-row lg:items-center"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-[11px] font-bold text-[#EA580C]">
                      {app.applicationRef}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase ${
                        app.status === "accepted"
                          ? "bg-emerald-50 text-emerald-700"
                          : app.status === "shortlisted"
                            ? "bg-sky-50 text-sky-700"
                            : app.status === "rejected"
                              ? "bg-red-50 text-red-700"
                              : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {app.status}
                    </span>
                    <span className="text-xs font-semibold text-[#24201D]">
                      {app.internshipTitle} · {app.companyName}
                    </span>
                  </div>

                  <div className="text-base font-bold text-[#24201D]">
                    {app.fullName}{" "}
                    {app.courseYear && (
                      <span className="text-xs font-medium text-[#75665B]">
                        ({app.courseYear})
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#75665B]">
                    <span>{app.email}</span>
                    <span>·</span>
                    <span>{app.phone}</span>
                    {app.collegeId && (
                      <>
                        <span>·</span>
                        <span>ID: {app.collegeId}</span>
                      </>
                    )}
                  </div>

                  {app.coverNote && (
                    <p className="max-w-2xl text-xs leading-relaxed text-[#6B6058]">
                      &ldquo;{app.coverNote}&rdquo;
                    </p>
                  )}

                  <div className="flex flex-wrap gap-3 pt-1">
                    {resumeHref && (
                      <a
                        href={resumeHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-semibold text-[#EA580C] hover:underline"
                      >
                        View Resume / CV ↗
                      </a>
                    )}
                    {app.portfolioUrl && (
                      <a
                        href={app.portfolioUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-semibold text-sky-700 hover:underline"
                      >
                        Portfolio / LinkedIn ↗
                      </a>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 lg:shrink-0">
                  <select
                    disabled={isBusy}
                    value={app.status}
                    onChange={(e) =>
                      handleStatusChange(
                        app,
                        e.target.value as InternshipApplication["status"]
                      )
                    }
                    className="rounded-full border border-orange-200 bg-[#FFFCF8] px-3.5 py-2 text-xs font-semibold text-[#24201D] outline-none focus:border-[#F97316]"
                  >
                    <option value="pending">Pending</option>
                    <option value="shortlisted">Shortlisted</option>
                    <option value="accepted">Accepted</option>
                    <option value="rejected">Rejected</option>
                  </select>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleDelete(app.id)}
                    className="rounded-full border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-600 hover:bg-red-100 disabled:opacity-50"
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
