"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  createInternship,
  updateInternship,
  uploadImageFile,
  resolveImageUrl,
  type Internship,
  type InternshipInput,
} from "@/lib/api";

const OPPORTUNITY_TYPES = ["Internship", "Full-Time Job", "Part-Time Job", "Campus Role"];
const WORK_MODES = ["Hybrid", "On-site", "Remote"];

interface InternshipFormProps {
  mode: "create" | "edit";
  initialInternship?: Internship;
}

export default function InternshipForm({
  mode,
  initialInternship,
}: InternshipFormProps) {
  const router = useRouter();

  const [title, setTitle] = useState(initialInternship?.title ?? "");
  const [slug, setSlug] = useState(initialInternship?.slug ?? "");
  const [companyName, setCompanyName] = useState(
    initialInternship?.companyName ?? ""
  );
  const [opportunityType, setOpportunityType] = useState(
    initialInternship?.opportunityType ?? "Internship"
  );
  const [workMode, setWorkMode] = useState(
    initialInternship?.workMode ?? "Hybrid"
  );
  const [location, setLocation] = useState(
    initialInternship?.location ?? "Mumbai"
  );
  const [stipend, setStipend] = useState(
    initialInternship?.stipend ?? "₹10,000 / month"
  );
  const [duration, setDuration] = useState(
    initialInternship?.duration ?? "3 Months"
  );
  const [applyDeadline, setApplyDeadline] = useState(
    initialInternship?.applyDeadline ?? ""
  );
  const [totalOpenings, setTotalOpenings] = useState(
    initialInternship ? String(initialInternship.totalOpenings) : "5"
  );
  const [availableOpenings, setAvailableOpenings] = useState(
    initialInternship ? String(initialInternship.availableOpenings) : "5"
  );
  const [status, setStatus] = useState<"published" | "draft">(
    initialInternship?.status ?? "published"
  );
  const [featured, setFeatured] = useState(
    initialInternship?.featured ?? false
  );
  const [shortDescription, setShortDescription] = useState(
    initialInternship?.shortDescription ?? ""
  );
  const [description, setDescription] = useState(
    initialInternship?.description ?? ""
  );

  const [images, setImages] = useState<string[]>(
    initialInternship?.images ?? []
  );
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [uploadingImages, setUploadingImages] = useState(false);

  const [skills, setSkills] = useState<string[]>(
    initialInternship?.skills?.length ? initialInternship.skills : [""]
  );
  const [perks, setPerks] = useState<string[]>(
    initialInternship?.perks?.length ? initialInternship.perks : [""]
  );

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setError("");
    setUploadingImages(true);
    try {
      const uploaded: string[] = [];
      for (const file of files) {
        const url = await uploadImageFile(file);
        uploaded.push(url);
      }
      setImages((prev) => [...prev, ...uploaded]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to upload image.");
    } finally {
      setUploadingImages(false);
      e.target.value = "";
    }
  }

  function handleAddImageUrl() {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    setImages((prev) => [...prev, trimmed]);
    setImageUrlInput("");
  }

  function removeImage(idx: number) {
    setImages((prev) => prev.filter((_, i) => i !== idx));
  }

  function updateListItem(
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    index: number,
    value: string
  ) {
    setter((prev) => prev.map((item, i) => (i === index ? value : item)));
  }

  function addListItem(setter: React.Dispatch<React.SetStateAction<string[]>>) {
    setter((prev) => [...prev, ""]);
  }

  function removeListItem(
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    index: number
  ) {
    setter((prev) => {
      const next = prev.filter((_, i) => i !== index);
      return next.length > 0 ? next : [""];
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    if (
      !title.trim() ||
      !companyName.trim() ||
      !shortDescription.trim() ||
      !description.trim()
    ) {
      setError("Role title, company name, short summary, and description are required.");
      return;
    }

    const totalNum = Math.max(1, Number(totalOpenings) || 1);
    const availNum = Math.max(0, Math.min(Number(availableOpenings) || 0, totalNum));

    const payload: InternshipInput = {
      ...(slug.trim() ? { slug: slug.trim() } : {}),
      title: title.trim(),
      companyName: companyName.trim(),
      shortDescription: shortDescription.trim(),
      description: description.trim(),
      opportunityType,
      workMode,
      location: location.trim() || "Mumbai",
      stipend: stipend.trim() || "Unpaid / Certificate",
      duration: duration.trim() || "3 Months",
      applyDeadline: applyDeadline.trim(),
      totalOpenings: totalNum,
      availableOpenings: availNum,
      skills: skills.map((s) => s.trim()).filter(Boolean),
      perks: perks.map((p) => p.trim()).filter(Boolean),
      images,
      status,
      featured,
    };

    setSubmitting(true);
    try {
      if (mode === "create") {
        await createInternship(payload);
        setSuccessMsg("Opportunity published! Redirecting...");
        setTimeout(() => router.push("/internships"), 600);
      } else if (initialInternship) {
        await updateInternship(initialInternship.id, payload);
        setSuccessMsg("Opportunity updated! Redirecting...");
        setTimeout(() => router.push("/internships"), 600);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save opportunity.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/internships"
            className="text-xs font-semibold uppercase tracking-widest text-[#EA580C] hover:text-[#C2410C]"
          >
            ← Back to Internships &amp; Jobs
          </Link>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#24201D]">
            {mode === "create"
              ? "Post New Internship / Job Opportunity"
              : "Edit Internship / Job Opportunity"}
          </h1>
          <p className="mt-1 text-sm text-[#75665B]">
            Publish internships, part-time roles, and full-time jobs for Xavier&apos;s students and visitors.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/internships"
            className="rounded-full border border-orange-200 bg-white px-5 py-2.5 text-sm font-semibold text-[#75665B] hover:bg-orange-50"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting || uploadingImages}
            className="rounded-full bg-[#F97316] px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-orange-500/20 transition hover:bg-[#EA580C] disabled:opacity-50"
          >
            {submitting
              ? "Saving..."
              : mode === "create"
                ? "Publish Opportunity"
                : "Save Changes"}
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
          {error}
        </div>
      )}
      {successMsg && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm text-emerald-700">
          {successMsg}
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className="space-y-5 rounded-3xl border border-orange-100 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-[#24201D]">Role Details</h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#75665B]">
                  Role / Job Title *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Frontend & Next.js Product Intern"
                  className="w-full rounded-xl border border-orange-200 bg-[#FFFCF8] px-4 py-2.5 text-sm text-[#24201D] outline-none focus:border-[#F97316]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#75665B]">
                  Company / Organization *
                </label>
                <input
                  type="text"
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="e.g., NovaCloud Campus Labs"
                  className="w-full rounded-xl border border-orange-200 bg-[#FFFCF8] px-4 py-2.5 text-sm text-[#24201D] outline-none focus:border-[#F97316]"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#75665B]">
                Short Summary *
              </label>
              <textarea
                rows={2}
                required
                value={shortDescription}
                onChange={(e) => setShortDescription(e.target.value)}
                placeholder="Concise 1-2 line overview shown on opportunity cards."
                className="w-full rounded-xl border border-orange-200 bg-[#FFFCF8] px-4 py-2.5 text-sm text-[#24201D] outline-none focus:border-[#F97316]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#75665B]">
                Full Role Description &amp; Responsibilities *
              </label>
              <textarea
                rows={7}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe day-to-day responsibilities, eligibility, and team details..."
                className="w-full rounded-xl border border-orange-200 bg-[#FFFCF8] px-4 py-2.5 text-sm leading-relaxed text-[#24201D] outline-none focus:border-[#F97316]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#75665B]">
                Custom URL Slug (optional)
              </label>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="auto-generated-from-title"
                className="w-full rounded-xl border border-orange-200 bg-[#FFFCF8] px-4 py-2.5 text-sm text-[#24201D] outline-none focus:border-[#F97316]"
              />
            </div>
          </section>

          {/* Skills & Perks */}
          <section className="grid gap-6 rounded-3xl border border-orange-100 bg-white p-6 shadow-sm sm:grid-cols-2">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#24201D]">Required Skills</h3>
                <button
                  type="button"
                  onClick={() => addListItem(setSkills)}
                  className="text-xs font-semibold text-[#EA580C] hover:underline"
                >
                  + Add Skill
                </button>
              </div>
              {skills.map((skill, idx) => (
                <div key={idx} className="flex gap-2">
                  <input
                    type="text"
                    value={skill}
                    onChange={(e) => updateListItem(setSkills, idx, e.target.value)}
                    placeholder="e.g., React, Figma, Excel"
                    className="flex-1 rounded-xl border border-orange-200 bg-[#FFFCF8] px-3 py-2 text-xs text-[#24201D] outline-none focus:border-[#F97316]"
                  />
                  <button
                    type="button"
                    onClick={() => removeListItem(setSkills, idx)}
                    className="rounded-xl border border-orange-200 px-3 text-xs text-[#75665B] hover:bg-red-50 hover:text-red-600"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#24201D]">Perks &amp; Benefits</h3>
                <button
                  type="button"
                  onClick={() => addListItem(setPerks)}
                  className="text-xs font-semibold text-[#EA580C] hover:underline"
                >
                  + Add Perk
                </button>
              </div>
              {perks.map((perk, idx) => (
                <div key={idx} className="flex gap-2">
                  <input
                    type="text"
                    value={perk}
                    onChange={(e) => updateListItem(setPerks, idx, e.target.value)}
                    placeholder="e.g., PPO, Certificate, LOR"
                    className="flex-1 rounded-xl border border-orange-200 bg-[#FFFCF8] px-3 py-2 text-xs text-[#24201D] outline-none focus:border-[#F97316]"
                  />
                  <button
                    type="button"
                    onClick={() => removeListItem(setPerks, idx)}
                    className="rounded-xl border border-orange-200 px-3 text-xs text-[#75665B] hover:bg-red-50 hover:text-red-600"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* Images */}
          <section className="space-y-4 rounded-3xl border border-orange-100 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-[#24201D]">Banner / Company Graphics</h2>
            <div className="flex flex-wrap gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-orange-50 px-5 py-2.5 text-xs font-semibold text-[#EA580C] ring-1 ring-orange-200 hover:bg-orange-100">
                {uploadingImages ? "Uploading..." : "+ Upload Image(s)"}
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleFileSelect}
                  className="hidden"
                />
              </label>

              <div className="flex flex-1 gap-2">
                <input
                  type="url"
                  value={imageUrlInput}
                  onChange={(e) => setImageUrlInput(e.target.value)}
                  placeholder="Or paste image URL..."
                  className="min-w-0 flex-1 rounded-full border border-orange-200 bg-[#FFFCF8] px-4 py-2 text-xs text-[#24201D] outline-none focus:border-[#F97316]"
                />
                <button
                  type="button"
                  onClick={handleAddImageUrl}
                  className="rounded-full border border-orange-200 px-4 py-2 text-xs font-semibold text-[#75665B] hover:bg-orange-50"
                >
                  Add
                </button>
              </div>
            </div>

            {images.length > 0 && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {images.map((img, idx) => (
                  <div
                    key={`${img}-${idx}`}
                    className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-orange-100 bg-orange-50"
                  >
                    <img
                      src={resolveImageUrl(img)}
                      alt={`Opportunity visual ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removeImage(idx)}
                      className="absolute right-2 top-2 rounded-full bg-black/75 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-red-600"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <section className="space-y-4 rounded-3xl border border-orange-100 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-[#24201D]">Compensation &amp; Settings</h2>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#75665B]">
                Status
              </label>
              <div className="grid grid-cols-2 gap-2 rounded-xl border border-orange-200 bg-[#FFFCF8] p-1">
                {(["published", "draft"] as const).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setStatus(opt)}
                    className={`rounded-lg py-2 text-xs font-semibold capitalize transition ${
                      status === opt
                        ? "bg-[#F97316] text-white"
                        : "text-[#75665B] hover:text-[#24201D]"
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#75665B]">
                Opportunity Type
              </label>
              <select
                value={opportunityType}
                onChange={(e) => setOpportunityType(e.target.value)}
                className="w-full rounded-xl border border-orange-200 bg-[#FFFCF8] px-3.5 py-2.5 text-sm text-[#24201D] outline-none focus:border-[#F97316]"
              >
                {OPPORTUNITY_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#75665B]">
                Work Mode
              </label>
              <select
                value={workMode}
                onChange={(e) => setWorkMode(e.target.value)}
                className="w-full rounded-xl border border-orange-200 bg-[#FFFCF8] px-3.5 py-2.5 text-sm text-[#24201D] outline-none focus:border-[#F97316]"
              >
                {WORK_MODES.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#75665B]">
                Location
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g., Mumbai / Remote"
                className="w-full rounded-xl border border-orange-200 bg-[#FFFCF8] px-3.5 py-2.5 text-sm text-[#24201D] outline-none focus:border-[#F97316]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#75665B]">
                Stipend / Salary
              </label>
              <input
                type="text"
                value={stipend}
                onChange={(e) => setStipend(e.target.value)}
                placeholder="e.g., ₹12,000 / month or ₹4.5 LPA"
                className="w-full rounded-xl border border-orange-200 bg-[#FFFCF8] px-3.5 py-2.5 text-sm text-[#24201D] outline-none focus:border-[#F97316]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#75665B]">
                Duration
              </label>
              <input
                type="text"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="e.g., 3 Months or Full-Time"
                className="w-full rounded-xl border border-orange-200 bg-[#FFFCF8] px-3.5 py-2.5 text-sm text-[#24201D] outline-none focus:border-[#F97316]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#75665B]">
                  Total Openings
                </label>
                <input
                  type="number"
                  min={1}
                  value={totalOpenings}
                  onChange={(e) => setTotalOpenings(e.target.value)}
                  className="w-full rounded-xl border border-orange-200 bg-[#FFFCF8] px-3.5 py-2.5 text-sm text-[#24201D] outline-none focus:border-[#F97316]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#75665B]">
                  Open Left
                </label>
                <input
                  type="number"
                  min={0}
                  value={availableOpenings}
                  onChange={(e) => setAvailableOpenings(e.target.value)}
                  className="w-full rounded-xl border border-orange-200 bg-[#FFFCF8] px-3.5 py-2.5 text-sm text-[#24201D] outline-none focus:border-[#F97316]"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#75665B]">
                Apply Deadline
              </label>
              <input
                type="date"
                value={applyDeadline}
                onChange={(e) => setApplyDeadline(e.target.value)}
                className="w-full rounded-xl border border-orange-200 bg-[#FFFCF8] px-3.5 py-2.5 text-sm text-[#24201D] outline-none focus:border-[#F97316]"
              />
            </div>

            <label className="flex cursor-pointer items-center justify-between border-t border-orange-100 pt-4">
              <div>
                <div className="text-sm font-semibold text-[#24201D]">Feature on Home</div>
                <div className="text-xs text-[#75665B]">Show in landing page spotlight</div>
              </div>
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="h-5 w-5 accent-[#F97316]"
              />
            </label>
          </section>
        </div>
      </div>
    </form>
  );
}
