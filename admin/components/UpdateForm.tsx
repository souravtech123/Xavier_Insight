
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  createUpdate,
  resolveImageUrl,
  updateCollegeUpdate,
  uploadImageFile,
  type CollegeUpdate,
  type CollegeUpdateInput,
  type UpdatePriority,
} from "@/lib/api";

const UPDATE_CATEGORIES = [
  "Academic",
  "Examination",
  "Holiday",
  "Admission",
  "Placement",
  "Cultural",
  "Sports",
  "Administrative",
  "General",
];

const PRIORITIES: {
  value: UpdatePriority;
  label: string;
  hint: string;
}[] = [
  {
    value: "normal",
    label: "Normal",
    hint: "Standard announcement or campus update",
  },
  {
    value: "important",
    label: "Important",
    hint: "Highlighted notice for students",
  },
  {
    value: "urgent",
    label: "Urgent",
    hint: "Top priority alert",
  },
];

function getTodayDateString() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

interface UpdateFormProps {
  mode: "create" | "edit";
  initialUpdate?: CollegeUpdate;
}

const sectionClass =
  "space-y-5 rounded-3xl border border-orange-100 bg-white p-6 shadow-sm shadow-orange-950/[0.02]";

const labelClass =
  "mb-2 block text-xs font-bold uppercase tracking-wider text-neutral-500";

const inputClass =
  "w-full rounded-xl border border-orange-100 bg-orange-50/40 px-4 py-3 text-sm text-neutral-800 outline-none transition placeholder:text-neutral-400 focus:border-orange-400 focus:bg-white focus:ring-4 focus:ring-orange-500/10";

const smallInputClass =
  "w-full rounded-xl border border-orange-100 bg-orange-50/40 px-4 py-2.5 text-sm text-neutral-800 outline-none transition placeholder:text-neutral-400 focus:border-orange-400 focus:bg-white focus:ring-4 focus:ring-orange-500/10";

export default function UpdateForm({
  mode,
  initialUpdate,
}: UpdateFormProps) {
  const router = useRouter();

  const [title, setTitle] = useState(initialUpdate?.title ?? "");
  const [slug, setSlug] = useState(initialUpdate?.slug ?? "");
  const [summary, setSummary] = useState(initialUpdate?.summary ?? "");
  const [content, setContent] = useState(initialUpdate?.content ?? "");

  const [category, setCategory] = useState(
    initialUpdate?.category ?? "Academic"
  );

  const [priority, setPriority] = useState<UpdatePriority>(
    initialUpdate?.priority ?? "normal"
  );

  const [department, setDepartment] = useState(
    initialUpdate?.department ?? "All Departments"
  );

  const [issuedBy, setIssuedBy] = useState(
    initialUpdate?.issuedBy ?? "Principal's Office"
  );

  const [noticeDate, setNoticeDate] = useState(
    initialUpdate?.noticeDate ?? ""
  );

  // Set the current date after the component mounts to avoid
  // evaluating new Date() during Next.js prerendering.
  useEffect(() => {
    if (!initialUpdate?.noticeDate) {
      setNoticeDate(getTodayDateString());
    }
  }, [initialUpdate?.noticeDate]);

  const [expiryDate, setExpiryDate] = useState(
    initialUpdate?.expiryDate ?? ""
  );

  const [attachmentUrl, setAttachmentUrl] = useState(
    initialUpdate?.attachmentUrl ?? ""
  );

  const [attachmentLabel, setAttachmentLabel] = useState(
    initialUpdate?.attachmentLabel ?? ""
  );

  const [uploadingAttachment, setUploadingAttachment] = useState(false);

  const [images, setImages] = useState<string[]>(
    initialUpdate?.images ?? []
  );

  const [imageUrlInput, setImageUrlInput] = useState("");
  const [uploadingImages, setUploadingImages] = useState(false);

  const [pinned, setPinned] = useState(initialUpdate?.pinned ?? false);
  const [featured, setFeatured] = useState(
    initialUpdate?.featured ?? false
  );

  const [status, setStatus] = useState<"published" | "draft">(
    initialUpdate?.status ?? "published"
  );

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  async function handleImageUpload(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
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
      setError(
        err instanceof Error
          ? err.message
          : "Failed to upload selected image(s)."
      );
    } finally {
      setUploadingImages(false);
      e.target.value = "";
    }
  }

  async function handleAttachmentUpload(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];
    if (!file) return;

    setError("");
    setUploadingAttachment(true);

    try {
      const url = await uploadImageFile(file);
      setAttachmentUrl(url);

      if (!attachmentLabel.trim()) {
        setAttachmentLabel(file.name);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to upload attachment."
      );
    } finally {
      setUploadingAttachment(false);
      e.target.value = "";
    }
  }

  function handleAddImageUrl() {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;

    setImages((prev) => [...prev, trimmed]);
    setImageUrlInput("");
  }

  function removeImage(index: number) {
    setImages((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    if (!title.trim() || !summary.trim() || !content.trim()) {
      setError(
        "Title, short summary, and full notice content are required."
      );
      return;
    }

    const payload: CollegeUpdateInput = {
      ...(slug.trim() ? { slug: slug.trim() } : {}),
      title: title.trim(),
      summary: summary.trim(),
      content: content.trim(),
      category,
      priority,
      department: department.trim() || "All Departments",
      issuedBy: issuedBy.trim() || "Xavier's Insight Desk",
      noticeDate: noticeDate || getTodayDateString(),
      expiryDate: expiryDate.trim(),
      attachmentUrl: attachmentUrl.trim(),
      attachmentLabel: attachmentLabel.trim(),
      images,
      pinned,
      featured,
      status,
    };

    setSubmitting(true);

    try {
      if (mode === "create") {
        await createUpdate(payload);
        setSuccessMsg(
          "College update published successfully! Redirecting..."
        );

        setTimeout(() => router.push("/updates"), 650);
      } else if (initialUpdate) {
        await updateCollegeUpdate(initialUpdate.id, payload);

        setSuccessMsg(
          "College update saved successfully! Redirecting..."
        );

        setTimeout(() => router.push("/updates"), 650);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to save update."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-5">
        <div>
          <Link
            href="/updates"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-orange-600 transition hover:text-orange-700"
          >
            <span>←</span>
            Back to College Updates
          </Link>

          <h1 className="mt-3 text-3xl font-bold tracking-tight text-neutral-900">
            {mode === "create"
              ? "Create College Update"
              : "Edit College Update"}
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-neutral-500">
            Publish official St. Xavier's College circulars, examination
            notices, holiday announcements, and campus updates.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/updates"
            className="rounded-full border border-orange-100 bg-white px-5 py-2.5 text-sm font-semibold text-neutral-600 transition hover:border-orange-200 hover:bg-orange-50"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={
              submitting || uploadingImages || uploadingAttachment
            }
            className="rounded-full bg-orange-500 px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-orange-500/20 transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting
              ? "Saving..."
              : mode === "create"
                ? status === "published"
                  ? "Publish Notice"
                  : "Save Draft"
                : "Save Changes"}
          </button>
        </div>
      </div>

      {/* Feedback */}
      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-medium text-red-700">
          {error}
        </div>
      )}

      {successMsg && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm font-medium text-emerald-700">
          {successMsg}
        </div>
      )}

      <div className="grid items-start gap-8 lg:grid-cols-3">
        {/* Main Content */}
        <div className="space-y-6 lg:col-span-2">
          {/* Notice Details */}
          <section className={sectionClass}>
            <div>
              <h2 className="text-lg font-bold text-neutral-900">
                Notice Details
              </h2>
              <p className="mt-1 text-xs text-neutral-500">
                Add the headline, summary, and complete circular content.
              </p>
            </div>

            <div>
              <label className={labelClass}>
                Headline / Title *
              </label>

              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., End-Semester Examination Timetable — Even Semester"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>
                Short Summary *
              </label>

              <textarea
                rows={2}
                required
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Brief 1–2 line summary displayed on cards and the homepage notice board."
                className={`${inputClass} resize-y`}
              />
            </div>

            <div>
              <label className={labelClass}>
                Full Notice / Circular Body *
              </label>

              <textarea
                rows={10}
                required
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write the full circular text, dates, instructions, room numbers, and student guidelines..."
                className={`${inputClass} resize-y leading-relaxed`}
              />
            </div>

            <div>
              <label className={labelClass}>
                Custom URL Slug (Optional)
              </label>

              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="auto-generated-from-title"
                className={smallInputClass}
              />

              <p className="mt-1.5 text-xs text-neutral-400">
                Leave empty to use an automatically generated slug.
              </p>
            </div>
          </section>

          {/* Circular Attachment */}
          <section className={sectionClass}>
            <div>
              <h2 className="text-lg font-bold text-neutral-900">
                Circular Attachment
              </h2>
              <p className="mt-1 text-xs text-neutral-500">
                Upload an official PDF or image circular, or provide an
                external link.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className={labelClass}>
                  Attachment Label
                </label>

                <input
                  type="text"
                  value={attachmentLabel}
                  onChange={(e) => setAttachmentLabel(e.target.value)}
                  placeholder="e.g., Download Official Timetable PDF"
                  className={smallInputClass}
                />
              </div>

              <div>
                <label className={labelClass}>
                  Upload File (PDF / Image)
                </label>

                <label className="flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-orange-200 bg-orange-50/50 px-4 py-3 text-xs font-semibold text-orange-700 transition hover:border-orange-400 hover:bg-orange-50">
                  <span>↑</span>
                  {uploadingAttachment
                    ? "Uploading circular..."
                    : "Choose Attachment"}

                  <input
                    type="file"
                    accept="application/pdf,image/*"
                    onChange={handleAttachmentUpload}
                    className="hidden"
                  />
                </label>

                {uploadingAttachment && (
                  <p className="mt-2 text-xs text-orange-600">
                    Uploading circular...
                  </p>
                )}
              </div>
            </div>

            <div>
              <label className={labelClass}>
                Attachment URL
              </label>

              <input
                type="text"
                value={attachmentUrl}
                onChange={(e) => setAttachmentUrl(e.target.value)}
                placeholder="https://... or /uploads/..."
                className={smallInputClass}
              />
            </div>

            {attachmentUrl && (
              <div className="flex items-center gap-3 rounded-2xl border border-orange-100 bg-orange-50/50 p-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-lg shadow-sm">
                  📄
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-neutral-800">
                    {attachmentLabel || "Notice Attachment"}
                  </p>
                  <p className="truncate text-xs text-neutral-500">
                    {attachmentUrl}
                  </p>
                </div>

                <a
                  href={resolveImageUrl(attachmentUrl)}
                  target="_blank"
                  rel="noreferrer"
                  className="shrink-0 text-xs font-bold text-orange-600 hover:text-orange-700"
                >
                  Preview ↗
                </a>
              </div>
            )}
          </section>

          {/* Gallery Images */}
          <section className={sectionClass}>
            <div>
              <h2 className="text-lg font-bold text-neutral-900">
                Banner &amp; Gallery Images
              </h2>
              <p className="mt-1 text-xs text-neutral-500">
                Add a poster, banner, or supporting images for this notice.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-orange-50 px-5 py-3 text-xs font-bold text-orange-700 ring-1 ring-orange-200 transition hover:bg-orange-100">
                {uploadingImages ? "Uploading..." : "+ Upload Image(s)"}

                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>

              <div className="flex min-w-0 flex-1 gap-2">
                <input
                  type="url"
                  value={imageUrlInput}
                  onChange={(e) => setImageUrlInput(e.target.value)}
                  placeholder="Paste image URL..."
                  className="min-w-0 flex-1 rounded-full border border-orange-100 bg-orange-50/40 px-4 py-2.5 text-xs text-neutral-800 outline-none transition focus:border-orange-400 focus:bg-white focus:ring-4 focus:ring-orange-500/10"
                />

                <button
                  type="button"
                  onClick={handleAddImageUrl}
                  className="rounded-full border border-orange-200 px-5 py-2.5 text-xs font-bold text-orange-700 transition hover:bg-orange-50"
                >
                  Add
                </button>
              </div>
            </div>

            {images.length > 0 ? (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                {images.map((img, idx) => (
                  <div
                    key={`${img}-${idx}`}
                    className="group relative aspect-[16/10] overflow-hidden rounded-2xl border border-orange-100 bg-orange-50"
                  >
                    <img
                      src={resolveImageUrl(img)}
                      alt={`Notice media ${idx + 1}`}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />

                    {idx === 0 && (
                      <span className="absolute bottom-2 left-2 rounded-full bg-white/95 px-3 py-1 text-[10px] font-bold text-orange-700 shadow-sm">
                        COVER IMAGE
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => removeImage(idx)}
                      className="absolute right-2 top-2 rounded-full bg-white/95 px-3 py-1.5 text-[10px] font-bold text-red-600 shadow-sm transition hover:bg-red-600 hover:text-white"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-orange-200 bg-orange-50/40 px-5 py-10 text-center">
                <div className="text-3xl">🖼️</div>
                <p className="mt-3 text-sm font-semibold text-neutral-700">
                  No images added yet
                </p>
                <p className="mt-1 text-xs text-neutral-500">
                  Upload a notice poster or add an image URL.
                </p>
              </div>
            )}

            {images.length > 1 && (
              <p className="text-xs text-neutral-400">
                The first image is used as the cover image.
              </p>
            )}
          </section>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Publishing Settings */}
          <section className={sectionClass}>
            <div>
              <h2 className="text-lg font-bold text-neutral-900">
                Publishing Settings
              </h2>
              <p className="mt-1 text-xs text-neutral-500">
                Control visibility and notice priority.
              </p>
            </div>

            {/* Status */}
            <div>
              <label className={labelClass}>Publication Status</label>

              <div className="grid grid-cols-2 gap-2 rounded-xl border border-orange-100 bg-orange-50/60 p-1">
                {(["published", "draft"] as const).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setStatus(opt)}
                    className={`rounded-lg py-2.5 text-xs font-bold capitalize transition ${
                      status === opt
                        ? "bg-orange-500 text-white shadow-sm"
                        : "text-neutral-500 hover:bg-white hover:text-neutral-800"
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            {/* Category */}
            <div>
              <label className={labelClass}>Category</label>

              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className={smallInputClass}
              >
                {UPDATE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Priority */}
            <div>
              <label className={labelClass}>Priority Level</label>

              <div className="space-y-2">
                {PRIORITIES.map((p) => {
                  const selected = priority === p.value;

                  const selectedClass =
                    p.value === "urgent"
                      ? "border-red-200 bg-red-50 text-red-800"
                      : p.value === "important"
                        ? "border-amber-200 bg-amber-50 text-amber-800"
                        : "border-orange-300 bg-orange-50 text-orange-800";

                  return (
                    <button
                      key={p.value}
                      type="button"
                      onClick={() => setPriority(p.value)}
                      className={`w-full rounded-xl border p-3.5 text-left transition ${
                        selected
                          ? selectedClass
                          : "border-orange-100 bg-white text-neutral-700 hover:border-orange-200 hover:bg-orange-50/40"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold">
                          {p.label}
                        </span>

                        {selected && (
                          <span className="text-xs font-bold">✓</span>
                        )}
                      </div>

                      <p className="mt-1 text-[11px] opacity-70">
                        {p.hint}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Toggles */}
            <div className="space-y-4 border-t border-orange-100 pt-5">
              <label className="flex cursor-pointer items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-bold text-neutral-800">
                    Pin to Top
                  </div>
                  <div className="mt-0.5 text-xs text-neutral-500">
                    Keep this notice at the top of the board.
                  </div>
                </div>

                <input
                  type="checkbox"
                  checked={pinned}
                  onChange={(e) => setPinned(e.target.checked)}
                  className="h-5 w-5 shrink-0 accent-orange-500"
                />
              </label>

              <div className="h-px bg-orange-100" />

              <label className="flex cursor-pointer items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-bold text-neutral-800">
                    Show on Homepage
                  </div>
                  <div className="mt-0.5 text-xs text-neutral-500">
                    Feature this update on the landing page.
                  </div>
                </div>

                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="h-5 w-5 shrink-0 accent-orange-500"
                />
              </label>
            </div>
          </section>

          {/* Metadata */}
          <section className={sectionClass}>
            <div>
              <h2 className="text-lg font-bold text-neutral-900">
                Notice Metadata
              </h2>
              <p className="mt-1 text-xs text-neutral-500">
                Specify the issuing authority and target audience.
              </p>
            </div>

            <div>
              <label className={labelClass}>Issued By</label>

              <input
                type="text"
                value={issuedBy}
                onChange={(e) => setIssuedBy(e.target.value)}
                placeholder="e.g., Principal's Office, Exam Cell"
                className={smallInputClass}
              />
            </div>

            <div>
              <label className={labelClass}>
                Department / Audience
              </label>

              <input
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                placeholder="e.g., All Departments, B.Com, TY B.Sc"
                className={smallInputClass}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>Notice Date</label>

                <input
                  type="date"
                  value={noticeDate}
                  onChange={(e) => setNoticeDate(e.target.value)}
                  className="w-full rounded-xl border border-orange-100 bg-orange-50/40 px-2 py-2.5 text-xs text-neutral-800 outline-none transition focus:border-orange-400 focus:bg-white focus:ring-4 focus:ring-orange-500/10"
                />
              </div>

              <div>
                <label className={labelClass}>Expiry Date</label>

                <input
                  type="date"
                  value={expiryDate}
                  onChange={(e) => setExpiryDate(e.target.value)}
                  className="w-full rounded-xl border border-orange-100 bg-orange-50/40 px-2 py-2.5 text-xs text-neutral-800 outline-none transition focus:border-orange-400 focus:bg-white focus:ring-4 focus:ring-orange-500/10"
                />
              </div>
            </div>
          </section>

          {/* Quick Overview */}
          <section className="rounded-3xl border border-orange-100 bg-orange-50/60 p-6">
            <h3 className="text-sm font-bold text-neutral-900">
              Notice Overview
            </h3>

            <div className="mt-4 space-y-3 text-xs">
              <div className="flex items-center justify-between gap-3">
                <span className="text-neutral-500">Status</span>
                <span className="font-bold capitalize text-neutral-800">
                  {status}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="text-neutral-500">Priority</span>
                <span className="font-bold capitalize text-neutral-800">
                  {priority}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="text-neutral-500">Category</span>
                <span className="font-bold text-neutral-800">
                  {category}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="text-neutral-500">Gallery Images</span>
                <span className="font-bold text-neutral-800">
                  {images.length}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="text-neutral-500">Pinned</span>
                <span className="font-bold text-neutral-800">
                  {pinned ? "Yes" : "No"}
                </span>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Bottom Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-orange-100 bg-white p-5 shadow-sm shadow-orange-950/[0.02]">
        <div>
          <p className="text-sm font-bold text-neutral-800">
            Ready to save your notice?
          </p>
          <p className="mt-1 text-xs text-neutral-500">
            Review the information before publishing.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/updates"
            className="rounded-full border border-orange-100 px-5 py-2.5 text-xs font-bold text-neutral-600 transition hover:bg-orange-50"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={
              submitting || uploadingImages || uploadingAttachment
            }
            className="rounded-full bg-orange-500 px-6 py-2.5 text-xs font-bold text-white shadow-lg shadow-orange-500/20 transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting
              ? "Saving..."
              : mode === "create"
                ? status === "published"
                  ? "Publish Notice"
                  : "Save Draft"
                : "Save Changes"}
          </button>
        </div>
      </div>
    </form>
  );
}
