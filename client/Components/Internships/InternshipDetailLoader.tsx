"use client";

import { use, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Bricolage_Grotesque } from "next/font/google";
import {
  createInternshipApplication,
  fetchInternshipBySlugOrId,
  formatEventDate,
  getStoredAuth,
  resolveImageUrl,
  uploadResumeFile,
  type Internship,
  type InternshipApplicationConfirmation,
} from "@/lib/api";

const display = Bricolage_Grotesque({ subsets: ["latin"], display: "swap" });

export default function InternshipDetailLoader({
  paramsPromise,
}: {
  paramsPromise: Promise<{ slug: string }>;
}) {
  const { slug } = use(paramsPromise);
  const searchParams = useSearchParams();
  const shouldAutoOpenApply = searchParams.get("apply") === "1";

  const [internship, setInternship] = useState<Internship | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [userId, setUserId] = useState<number | null>(null);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [collegeId, setCollegeId] = useState("");
  const [courseYear, setCourseYear] = useState("");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [resumeUrl, setResumeUrl] = useState("");
  const [coverNote, setCoverNote] = useState("");

  const [uploadingResume, setUploadingResume] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [applyError, setApplyError] = useState("");
  const [confirmation, setConfirmation] =
    useState<InternshipApplicationConfirmation | null>(null);

  const applyPanelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stored = getStoredAuth();
    if (stored?.user) {
      setUserId(stored.user.id);
      setFullName((prev) => prev || stored.user.fullName);
      setEmail((prev) => prev || stored.user.email);
      setPhone((prev) => prev || stored.user.phone || "");
      setCollegeId((prev) => prev || stored.user.collegeId || "");
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchInternshipBySlugOrId(slug)
      .then((data) => {
        if (!active) return;
        if (data.status !== "published") {
          setError("This opportunity is currently unavailable.");
          setInternship(null);
        } else {
          setInternship(data);
          setError("");
        }
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Opportunity not found.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  useEffect(() => {
    if (!shouldAutoOpenApply || !internship) return;
    const frame = requestAnimationFrame(() => {
      applyPanelRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
    return () => cancelAnimationFrame(frame);
  }, [shouldAutoOpenApply, internship]);

  async function handleResumeUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setApplyError("");
    setUploadingResume(true);
    try {
      const url = await uploadResumeFile(file);
      setResumeUrl(url);
    } catch (err) {
      setApplyError(
        err instanceof Error ? err.message : "Failed to upload resume."
      );
    } finally {
      setUploadingResume(false);
      e.target.value = "";
    }
  }

  async function handleApplySubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!internship) return;
    setApplyError("");
    setSubmitting(true);

    try {
      const res = await createInternshipApplication({
        internshipId: internship.id,
        userId,
        fullName,
        email,
        phone,
        collegeId,
        courseYear,
        portfolioUrl,
        resumeUrl,
        coverNote,
      });
      setConfirmation(res);
    } catch (err) {
      setApplyError(
        err instanceof Error ? err.message : "Failed to submit application."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-6 py-12 md:px-12">
        <div className="h-80 animate-pulse rounded-3xl bg-orange-50" />
      </div>
    );
  }

  if (error || !internship) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-20 text-center">
        <div className="rounded-3xl border border-orange-200 bg-white p-10">
          <h1 className={`${display.className} text-2xl font-bold text-[#24201D]`}>
            Opportunity Not Found
          </h1>
          <p className="mt-3 text-sm text-[#75665B]">
            {error || "This role may have been closed or removed."}
          </p>
          <Link
            href="/internships"
            className="mt-6 inline-flex rounded-full bg-[#F97316] px-6 py-3 text-sm font-semibold text-white hover:bg-[#EA580C]"
          >
            Browse All Internships &amp; Jobs
          </Link>
        </div>
      </div>
    );
  }

  const coverUrl = internship.images[0]
    ? resolveImageUrl(internship.images[0])
    : "";
  const isClosed = internship.availableOpenings <= 0;

  return (
    <div className="min-h-screen bg-[#FFFCF8] px-6 py-12 text-[#24201D] md:px-12">
      <div className="mx-auto max-w-6xl space-y-8">
        <Link
          href="/internships"
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#EA580C] hover:text-[#C2410C]"
        >
          ← Back to Internships &amp; Jobs
        </Link>

        {coverUrl && (
          <div className="overflow-hidden rounded-3xl border border-orange-200 bg-orange-50">
            <img
              src={coverUrl}
              alt={internship.title}
              className="aspect-[21/8] w-full object-cover"
            />
          </div>
        )}

        <div className="grid gap-8 lg:grid-cols-3">
          {/* Left Details */}
          <div className="space-y-6 lg:col-span-2">
            <div className="rounded-3xl border border-orange-100 bg-white p-7 shadow-sm">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-bold uppercase text-[#EA580C]">
                  {internship.opportunityType}
                </span>
                <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold text-[#75665B]">
                  {internship.workMode} · {internship.location}
                </span>
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                  {internship.availableOpenings} openings left
                </span>
              </div>

              <h1 className={`${display.className} mt-4 text-3xl font-bold sm:text-4xl`}>
                {internship.title}
              </h1>
              <p className="mt-1 text-base font-semibold text-[#EA580C]">
                {internship.companyName}
              </p>

              <div className="mt-6 grid gap-4 rounded-2xl border border-orange-100 bg-[#FFFCF8] p-4 text-xs sm:grid-cols-3">
                <div>
                  <div className="uppercase tracking-wider text-[#9A887A]">Stipend / Pay</div>
                  <div className="mt-1 text-sm font-bold text-[#24201D]">
                    {internship.stipend}
                  </div>
                </div>
                <div>
                  <div className="uppercase tracking-wider text-[#9A887A]">Duration</div>
                  <div className="mt-1 text-sm font-bold text-[#24201D]">
                    {internship.duration}
                  </div>
                </div>
                <div>
                  <div className="uppercase tracking-wider text-[#9A887A]">Deadline</div>
                  <div className="mt-1 text-sm font-bold text-[#24201D]">
                    {internship.applyDeadline
                      ? formatEventDate(internship.applyDeadline)
                      : "Rolling"}
                  </div>
                </div>
              </div>

              <div className="mt-6 whitespace-pre-line text-base leading-8 text-[#4A423C]">
                {internship.description}
              </div>
            </div>

            {(internship.skills.length > 0 || internship.perks.length > 0) && (
              <div className="grid gap-6 sm:grid-cols-2">
                {internship.skills.length > 0 && (
                  <div className="rounded-3xl border border-orange-100 bg-white p-6 shadow-sm">
                    <h2 className={`${display.className} text-lg font-bold`}>
                      Required Skills
                    </h2>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {internship.skills.map((skill) => (
                        <span
                          key={skill}
                          className="rounded-full border border-orange-200 bg-orange-50/70 px-3.5 py-1.5 text-xs font-semibold text-[#C2410C]"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {internship.perks.length > 0 && (
                  <div className="rounded-3xl border border-orange-100 bg-white p-6 shadow-sm">
                    <h2 className={`${display.className} text-lg font-bold`}>
                      Perks &amp; Benefits
                    </h2>
                    <ul className="mt-4 space-y-2 text-sm text-[#6B6058]">
                      {internship.perks.map((perk) => (
                        <li key={perk} className="flex items-start gap-2">
                          <span className="mt-1 text-[#F97316]">✓</span>
                          <span>{perk}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Apply Panel */}
          <div ref={applyPanelRef} className="lg:col-span-1">
            <div className="sticky top-24 rounded-3xl border border-orange-200 bg-white p-6 shadow-lg shadow-orange-500/5">
              {confirmation ? (
                <div className="space-y-4 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-xl text-emerald-700">
                    ✓
                  </div>
                  <h2 className={`${display.className} text-2xl font-bold`}>
                    Application Submitted!
                  </h2>
                  <p className="text-sm text-[#6B6058]">
                    Reference:{" "}
                    <span className="font-bold text-[#EA580C]">
                      {confirmation.application.applicationRef}
                    </span>
                  </p>
                  <p className="text-xs leading-relaxed text-[#75665B]">
                    Our team and {internship.companyName} will review your profile and contact you at{" "}
                    <span className="font-semibold text-[#24201D]">
                      {confirmation.application.email}
                    </span>
                    .
                  </p>
                  <Link
                    href="/internships"
                    className="inline-flex rounded-full bg-[#F97316] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#EA580C]"
                  >
                    Browse More Roles
                  </Link>
                </div>
              ) : isClosed ? (
                <div className="text-center">
                  <h2 className={`${display.className} text-xl font-bold`}>
                    Applications Closed
                  </h2>
                  <p className="mt-2 text-sm text-[#75665B]">
                    All openings for this role have been filled.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleApplySubmit} className="space-y-4">
                  <div>
                    <h2 className={`${display.className} text-xl font-bold`}>
                      Apply for this Role
                    </h2>
                    <p className="mt-1 text-xs text-[#75665B]">
                      Submit your details and resume below.
                    </p>
                  </div>

                  {applyError && (
                    <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
                      {applyError}
                    </div>
                  )}

                  <div>
                    <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#75665B]">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Your full name"
                      className="w-full rounded-xl border border-orange-200 bg-[#FFFCF8] px-3.5 py-2 text-sm outline-none focus:border-[#F97316]"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#75665B]">
                      Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full rounded-xl border border-orange-200 bg-[#FFFCF8] px-3.5 py-2 text-sm outline-none focus:border-[#F97316]"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#75665B]">
                      Phone / WhatsApp *
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="9876543210"
                      className="w-full rounded-xl border border-orange-200 bg-[#FFFCF8] px-3.5 py-2 text-sm outline-none focus:border-[#F97316]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#75665B]">
                        College ID
                      </label>
                      <input
                        type="text"
                        value={collegeId}
                        onChange={(e) => setCollegeId(e.target.value)}
                        placeholder="Optional"
                        className="w-full rounded-xl border border-orange-200 bg-[#FFFCF8] px-3 py-2 text-xs outline-none focus:border-[#F97316]"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#75665B]">
                        Course &amp; Year
                      </label>
                      <input
                        type="text"
                        value={courseYear}
                        onChange={(e) => setCourseYear(e.target.value)}
                        placeholder="e.g., TY BSc IT"
                        className="w-full rounded-xl border border-orange-200 bg-[#FFFCF8] px-3 py-2 text-xs outline-none focus:border-[#F97316]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#75665B]">
                      Resume (PDF Upload or Link)
                    </label>
                    <input
                      type="file"
                      accept="application/pdf,image/*"
                      onChange={handleResumeUpload}
                      className="block w-full cursor-pointer rounded-xl border border-dashed border-orange-200 bg-[#FFFCF8] px-3 py-2 text-xs text-[#75665B] file:mr-2 file:rounded-lg file:border-0 file:bg-[#F97316] file:px-2.5 file:py-1 file:text-xs file:font-semibold file:text-white"
                    />
                    {uploadingResume && (
                      <p className="mt-1 text-xs text-[#EA580C]">Uploading resume...</p>
                    )}
                    <input
                      type="text"
                      value={resumeUrl}
                      onChange={(e) => setResumeUrl(e.target.value)}
                      placeholder="Or paste Google Drive / PDF link"
                      className="mt-2 w-full rounded-xl border border-orange-200 bg-[#FFFCF8] px-3.5 py-2 text-xs outline-none focus:border-[#F97316]"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#75665B]">
                      Portfolio / LinkedIn / GitHub
                    </label>
                    <input
                      type="url"
                      value={portfolioUrl}
                      onChange={(e) => setPortfolioUrl(e.target.value)}
                      placeholder="https://linkedin.com/in/..."
                      className="w-full rounded-xl border border-orange-200 bg-[#FFFCF8] px-3.5 py-2 text-xs outline-none focus:border-[#F97316]"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#75665B]">
                      Why should we pick you?
                    </label>
                    <textarea
                      rows={3}
                      value={coverNote}
                      onChange={(e) => setCoverNote(e.target.value)}
                      placeholder="Brief pitch about your skills or projects..."
                      className="w-full rounded-xl border border-orange-200 bg-[#FFFCF8] px-3.5 py-2 text-xs outline-none focus:border-[#F97316]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting || uploadingResume}
                    className="w-full rounded-full bg-[#F97316] py-3 text-sm font-semibold text-white shadow-lg shadow-orange-500/20 transition hover:bg-[#EA580C] disabled:opacity-50"
                  >
                    {submitting ? "Submitting..." : "Submit Application →"}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
