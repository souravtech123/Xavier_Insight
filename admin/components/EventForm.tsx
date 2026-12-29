
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bricolage_Grotesque } from "next/font/google";

import {
  createEvent,
  updateEvent,
  uploadImageFile,
  resolveImageUrl,
  type CampusEvent,
  type EventInput,
  type EventScheduleItem,
} from "@/lib/api";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  display: "swap",
});

const EVENT_CATEGORIES = [
  "Freshers",
  "Farewell",
  "Cultural",
  "Tech Fest",
  "Sports",
  "Workshop",
  "Music",
  "Other",
];

interface EventFormProps {
  mode: "create" | "edit";
  initialEvent?: CampusEvent;
}

const sectionClass =
  "rounded-3xl border border-orange-200/70 bg-white/90 p-6 shadow-[0_12px_40px_rgba(124,74,35,0.06)] sm:p-8";

const inputClass =
  "w-full rounded-xl border border-orange-200/70 bg-white px-4 py-3 text-sm text-[#24201D] shadow-sm shadow-orange-950/[0.02] outline-none transition placeholder:text-[#B3A397] focus:border-[#F97316] focus:ring-4 focus:ring-orange-100";

const labelClass =
  "mb-2 block text-xs font-semibold uppercase tracking-wider text-[#7C6A5C]";

export default function EventForm({
  mode,
  initialEvent,
}: EventFormProps) {
  const router = useRouter();

  const [title, setTitle] = useState(initialEvent?.title ?? "");
  const [slug, setSlug] = useState(initialEvent?.slug ?? "");
  const [venue, setVenue] = useState(initialEvent?.venue ?? "");
  const [category, setCategory] = useState(
    initialEvent?.category ?? "Freshers"
  );

  const [eventDate, setEventDate] = useState(
    initialEvent?.eventDate ?? ""
  );
  const [eventTime, setEventTime] = useState(
    initialEvent?.eventTime ?? ""
  );
  const [dressCode, setDressCode] = useState(
    initialEvent?.dressCode ?? ""
  );

  const [price, setPrice] = useState(
    initialEvent ? String(initialEvent.price) : "499"
  );

  const [totalSpots, setTotalSpots] = useState(
    initialEvent ? String(initialEvent.totalSpots) : "150"
  );

  const [availableSpots, setAvailableSpots] = useState(
    initialEvent ? String(initialEvent.availableSpots) : "150"
  );

  const [status, setStatus] = useState<"published" | "draft">(
    initialEvent?.status ?? "published"
  );

  const [featured, setFeatured] = useState(
    initialEvent?.featured ?? false
  );

  const [shortDescription, setShortDescription] = useState(
    initialEvent?.shortDescription ?? ""
  );

  const [description, setDescription] = useState(
    initialEvent?.description ?? ""
  );

  const [images, setImages] = useState<string[]>(
    initialEvent?.images ?? []
  );

  const [imageUrlInput, setImageUrlInput] = useState("");
  const [uploadingImages, setUploadingImages] = useState(false);

  const [highlights, setHighlights] = useState<string[]>(
    initialEvent?.highlights?.length
      ? initialEvent.highlights
      : [""]
  );

  const [perks, setPerks] = useState<string[]>(
    initialEvent?.perks?.length
      ? initialEvent.perks
      : [""]
  );

  const [schedule, setSchedule] = useState<EventScheduleItem[]>(
    initialEvent?.schedule?.length
      ? initialEvent.schedule
      : [{ time: "6:00 PM", title: "", details: "" }]
  );

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // IMAGE MANAGEMENT

  async function handleFileSelect(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const files = Array.from(e.target.files || []);

    if (!files.length) return;

    setError("");
    setUploadingImages(true);

    try {
      const uploadedUrls: string[] = [];

      for (const file of files) {
        const url = await uploadImageFile(file);
        uploadedUrls.push(url);
      }

      setImages((prev) => [...prev, ...uploadedUrls]);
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

  function handleAddImageUrl() {
    const trimmed = imageUrlInput.trim();

    if (!trimmed) return;

    setImages((prev) => [...prev, trimmed]);
    setImageUrlInput("");
  }

  function moveImageAsCover(index: number) {
    if (index === 0) return;

    setImages((prev) => {
      const copy = [...prev];
      const [picked] = copy.splice(index, 1);

      return [picked, ...copy];
    });
  }

  function removeImage(index: number) {
    setImages((prev) => prev.filter((_, i) => i !== index));
  }

  // DYNAMIC LIST MANAGEMENT

  function updateListItem(
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    index: number,
    value: string
  ) {
    setter((prev) =>
      prev.map((item, i) => (i === index ? value : item))
    );
  }

  function addListItem(
    setter: React.Dispatch<React.SetStateAction<string[]>>
  ) {
    setter((prev) => [...prev, ""]);
  }

  function removeListItem(
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    index: number
  ) {
    setter((prev) => {
      const next = prev.filter((_, i) => i !== index);
      return next.length ? next : [""];
    });
  }

  // SCHEDULE MANAGEMENT

  function updateScheduleItem(
    index: number,
    field: keyof EventScheduleItem,
    value: string
  ) {
    setSchedule((prev) =>
      prev.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      )
    );
  }

  function addScheduleSlot() {
    setSchedule((prev) => [
      ...prev,
      { time: "", title: "", details: "" },
    ]);
  }

  function removeScheduleSlot(index: number) {
    setSchedule((prev) => {
      const next = prev.filter((_, i) => i !== index);

      return next.length
        ? next
        : [{ time: "6:00 PM", title: "", details: "" }];
    });
  }

  // FORM SUBMISSION

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    setError("");
    setSuccessMsg("");

    const parsedPrice = Number(price);
    const parsedTotalSpots = Number(totalSpots);
    const parsedAvailableSpots = Number(availableSpots);

    if (!title.trim() || !venue.trim()) {
      setError("Event title and venue are required.");
      return;
    }

    if (!shortDescription.trim() || !description.trim()) {
      setError(
        "Both short summary and full event description are required."
      );
      return;
    }

    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      setError("Please enter a valid pass price.");
      return;
    }

    if (!Number.isInteger(parsedTotalSpots) || parsedTotalSpots < 1) {
      setError("Total spots must be at least 1.");
      return;
    }

    if (
      !Number.isInteger(parsedAvailableSpots) ||
      parsedAvailableSpots < 0
    ) {
      setError("Available spots must be 0 or greater.");
      return;
    }

    const payload: EventInput = {
      ...(slug.trim() ? { slug: slug.trim() } : {}),
      title: title.trim(),
      shortDescription: shortDescription.trim(),
      description: description.trim(),
      venue: venue.trim(),
      eventDate: eventDate.trim(),
      eventTime: eventTime.trim(),
      dressCode: dressCode.trim(),
      price: parsedPrice,
      totalSpots: parsedTotalSpots,
      availableSpots: Math.min(
        parsedAvailableSpots,
        parsedTotalSpots
      ),
      category,
      highlights: highlights.map((h) => h.trim()).filter(Boolean),
      perks: perks.map((p) => p.trim()).filter(Boolean),
      schedule: schedule.filter(
        (s) => s.title.trim() || s.details.trim()
      ),
      images,
      status,
      featured,
    };

    setSubmitting(true);

    try {
      if (mode === "create") {
        await createEvent(payload);

        router.push("/events");
        router.refresh();
      } else if (initialEvent) {
        const updated = await updateEvent(initialEvent.id, payload);

        setSlug(updated.slug);
        setSuccessMsg("Event updated and saved successfully.");

        router.refresh();
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to save event."
      );
    } finally {
      setSubmitting(false);
    }
  }

  // UI

  return (
    <form
      onSubmit={handleSubmit}
      className={`${display.className} space-y-8 text-[#24201D]`}
    >
      {/* HEADER */}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/events"
            className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9A887A] transition hover:text-[#C2410C]"
          >
            ← Back to Events Manager
          </Link>

          <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#24201D] sm:text-4xl">
            {mode === "create"
              ? "Create New College Event"
              : `Edit Event: ${initialEvent?.title}`}
          </h1>

          <p className="mt-2 text-sm leading-7 text-[#7C6A5C]">
            Configure event details, posters, gallery, pass pricing,
            and registration capacity.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/events"
            className="rounded-full border border-orange-200 px-5 py-2.5 text-sm font-semibold text-[#6B6058] transition hover:bg-orange-50"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={submitting || uploadingImages}
            className="rounded-full bg-[#F97316] px-6 py-2.5 text-sm font-semibold text-[#24201D] transition hover:bg-[#EA580C] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting
              ? "Saving..."
              : mode === "create"
                ? "Publish Event"
                : "Save Changes"}
          </button>
        </div>
      </div>

      {/* MESSAGES */}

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

      {/* EVENT OVERVIEW */}

      <section className={sectionClass}>
        <h2 className="text-xl font-bold tracking-tight text-[#24201D]">
          Event Overview & Venue
        </h2>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className={labelClass}>Event Title *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Xavier's Freshers' Night: Neon Genesis 2027"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Venue / Campus Location *</label>
            <input
              required
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              placeholder="Main College Auditorium & Central Lawn"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={inputClass}
            >
              {EVENT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>Event Date</label>
            <input
              type="date"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Event Time</label>
            <input
              value={eventTime}
              onChange={(e) => setEventTime(e.target.value)}
              placeholder="6:00 PM – 11:00 PM"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Dress Code / Theme</label>
            <input
              value={dressCode}
              onChange={(e) => setDressCode(e.target.value)}
              placeholder="Black Tie / Neon Glam"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>URL Slug (Optional)</label>
            <input
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="freshers-night-neon-genesis"
              className={`${inputClass} font-mono`}
            />
          </div>

          <div>
            <label className={labelClass}>Pass Price (₹) *</label>
            <input
              type="number"
              min="0"
              step="1"
              required
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className={inputClass}
            />
            <p className="mt-1.5 text-xs text-[#9A887A]">
              Enter 0 for free entry.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Total Spots *</label>
              <input
                type="number"
                min="1"
                required
                value={totalSpots}
                onChange={(e) => {
                  const val = e.target.value;
                  setTotalSpots(val);

                  if (mode === "create") {
                    setAvailableSpots(val);
                  }
                }}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Available Spots *</label>
              <input
                type="number"
                min="0"
                required
                value={availableSpots}
                onChange={(e) => setAvailableSpots(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>Visibility Status</label>
            <select
              value={status}
              onChange={(e) =>
                setStatus(e.target.value as "published" | "draft")
              }
              className={inputClass}
            >
              <option value="published">
                Published (Visible on Consumer Site)
              </option>
              <option value="draft">
                Draft (Hidden from Consumers)
              </option>
            </select>
          </div>

          <div className="flex items-end pb-2">
            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-orange-200/70 bg-white px-4 py-3 text-sm text-[#4A4038]">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="h-4 w-4 accent-[#F97316]"
              />
              Feature this event on Landing Page
            </label>
          </div>
        </div>
      </section>

      {/* DESCRIPTIONS */}

      <section className={sectionClass}>
        <h2 className="text-xl font-bold tracking-tight text-[#24201D]">
          Event Descriptions
        </h2>

        <div className="mt-5 space-y-5">
          <div>
            <label className={labelClass}>
              Short Summary (Shown on Event Listing Cards) *
            </label>
            <textarea
              required
              rows={2}
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              placeholder="A crisp 1–2 sentence hook that excites students to register..."
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>
              Full Event Description (Shown on Registration Page) *
            </label>
            <textarea
              required
              rows={6}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Share the complete theme, performances, activities, dining, and what makes this college event unmissable..."
              className={`${inputClass} leading-relaxed`}
            />
          </div>
        </div>
      </section>

      {/* IMAGE GALLERY */}

      <section className={sectionClass}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-[#24201D]">
              Event Posters & Gallery
            </h2>
            <p className="mt-1 text-xs text-[#7C6A5C]">
              Upload posters/photos or paste image URLs. The first image
              is used as the cover.
            </p>
          </div>

          <label className="cursor-pointer rounded-full bg-orange-50 px-5 py-2.5 text-xs font-semibold text-[#C2410C] ring-1 ring-orange-200 transition hover:bg-[#F97316]/25">
            {uploadingImages ? "Uploading..." : "+ Upload Image Files"}

            <input
              type="file"
              multiple
              accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
              onChange={handleFileSelect}
              disabled={uploadingImages}
              className="hidden"
            />
          </label>
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          <input
            type="text"
            value={imageUrlInput}
            onChange={(e) => setImageUrlInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleAddImageUrl();
              }
            }}
            placeholder="Paste an image URL (https://... or /uploads/...)"
            className="min-w-[260px] flex-1 rounded-xl border border-orange-200/70 bg-white px-4 py-2.5 text-sm text-[#24201D] outline-none transition focus:border-[#F97316]"
          />

          <button
            type="button"
            onClick={handleAddImageUrl}
            className="rounded-xl border border-orange-200 bg-orange-50/70 px-5 py-2.5 text-sm font-semibold text-[#24201D] transition hover:bg-orange-50"
          >
            Add URL
          </button>
        </div>

        {images.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-orange-200 p-8 text-center text-sm text-[#9A887A]">
            No images added yet. Upload posters or paste image URLs
            to build the event gallery.
          </div>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {images.map((img, idx) => (
              <div
                key={`${img}-${idx}`}
                className="group overflow-hidden rounded-2xl border border-orange-200/70 bg-white"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#FFF9F3]">
                  <img
                    src={resolveImageUrl(img)}
                    alt={`Event preview ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />

                  {idx === 0 && (
                    <span className="absolute left-3 top-3 rounded-full bg-[#F97316] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#24201D]">
                      Cover Image
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 px-3 py-2.5 text-xs">
                  <span className="truncate text-[#7C6A5C]">
                    {img}
                  </span>

                  <div className="flex shrink-0 items-center gap-2">
                    {idx > 0 && (
                      <button
                        type="button"
                        onClick={() => moveImageAsCover(idx)}
                        className="rounded-lg bg-orange-50 px-2.5 py-1 font-medium text-[#4A4038] transition hover:bg-[#F97316] hover:text-[#24201D]"
                      >
                        Set Cover
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => removeImage(idx)}
                      className="rounded-lg bg-red-50 px-2.5 py-1 font-medium text-red-700 transition hover:bg-red-100"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* HIGHLIGHTS & PERKS */}

      <div className="grid gap-8 lg:grid-cols-2">
        <section className={sectionClass}>
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xl font-bold tracking-tight text-[#24201D]">
              Event Highlights
            </h2>

            <button
              type="button"
              onClick={() => addListItem(setHighlights)}
              className="rounded-full border border-orange-200 px-3.5 py-1.5 text-xs font-semibold text-[#C2410C] transition hover:border-[#F97316]"
            >
              + Add Highlight
            </button>
          </div>

          <div className="mt-4 space-y-3">
            {highlights.map((item, idx) => (
              <div key={idx} className="flex gap-2">
                <input
                  value={item}
                  onChange={(e) =>
                    updateListItem(setHighlights, idx, e.target.value)
                  }
                  placeholder="e.g. Mr. & Ms. Freshers Ramp Walk"
                  className="flex-1 rounded-xl border border-orange-200/70 bg-white px-3.5 py-2.5 text-sm text-[#24201D] shadow-sm outline-none placeholder:text-[#B3A397] focus:border-[#F97316] focus:ring-4 focus:ring-orange-100"
                />

                <button
                  type="button"
                  onClick={() => removeListItem(setHighlights, idx)}
                  className="rounded-xl border border-orange-200/70 px-3 text-xs text-[#7C6A5C] transition hover:border-red-200 hover:text-red-700"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className={sectionClass}>
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xl font-bold tracking-tight text-[#24201D]">
              Pass Perks & Inclusions
            </h2>

            <button
              type="button"
              onClick={() => addListItem(setPerks)}
              className="rounded-full border border-orange-200 px-3.5 py-1.5 text-xs font-semibold text-[#C2410C] transition hover:border-[#F97316]"
            >
              + Add Perk
            </button>
          </div>

          <div className="mt-4 space-y-3">
            {perks.map((item, idx) => (
              <div key={idx} className="flex gap-2">
                <input
                  value={item}
                  onChange={(e) =>
                    updateListItem(setPerks, idx, e.target.value)
                  }
                  placeholder="e.g. Gala Dinner & Souvenir Wristband"
                  className="flex-1 rounded-xl border border-orange-200/70 bg-white px-3.5 py-2.5 text-sm text-[#24201D] shadow-sm outline-none placeholder:text-[#B3A397] focus:border-[#F97316] focus:ring-4 focus:ring-orange-100"
                />

                <button
                  type="button"
                  onClick={() => removeListItem(setPerks, idx)}
                  className="rounded-xl border border-orange-200/70 px-3 text-xs text-[#7C6A5C] transition hover:border-red-200 hover:text-red-700"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* EVENT SCHEDULE */}

      <section className={sectionClass}>
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-[#24201D]">
              Event Schedule / Lineup
            </h2>

            <p className="mt-1 text-xs text-[#7C6A5C]">
              Help students visualize the timeline of performances,
              awards, and activities.
            </p>
          </div>

          <button
            type="button"
            onClick={addScheduleSlot}
            className="shrink-0 rounded-full border border-orange-200 px-4 py-2 text-xs font-semibold text-[#C2410C] transition hover:border-[#F97316]"
          >
            + Add Slot
          </button>
        </div>

        <div className="mt-5 space-y-4">
          {schedule.map((slotItem, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-orange-200/70 bg-white p-4 sm:p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-1 flex-wrap gap-3">
                  <input
                    value={slotItem.time}
                    onChange={(e) =>
                      updateScheduleItem(idx, "time", e.target.value)
                    }
                    placeholder="6:00 PM"
                    className="w-32 rounded-xl border border-orange-200/70 bg-[#FFF9F3] px-3 py-2 text-sm font-semibold text-[#C2410C] outline-none focus:border-[#F97316]"
                  />

                  <input
                    value={slotItem.title}
                    onChange={(e) =>
                      updateScheduleItem(idx, "title", e.target.value)
                    }
                    placeholder="Slot headline (e.g. Red Carpet & Welcome)"
                    className="min-w-[220px] flex-1 rounded-xl border border-orange-200/70 bg-[#FFF9F3] px-3.5 py-2 text-sm text-[#24201D] outline-none focus:border-[#F97316]"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => removeScheduleSlot(idx)}
                  className="rounded-xl border border-orange-200/70 px-3 py-2 text-xs text-[#7C6A5C] transition hover:border-red-200 hover:text-red-700"
                >
                  Remove Slot
                </button>
              </div>

              <textarea
                rows={2}
                value={slotItem.details}
                onChange={(e) =>
                  updateScheduleItem(idx, "details", e.target.value)
                }
                placeholder="Describe what happens during this segment..."
                className="mt-3 w-full rounded-xl border border-orange-200/70 bg-[#FFF9F3] px-3.5 py-2.5 text-sm text-[#4A4038] outline-none focus:border-[#F97316]"
              />
            </div>
          ))}
        </div>
      </section>

      {/* FOOTER ACTIONS */}

      <div className="flex justify-end gap-3 pb-8">
        <Link
          href="/events"
          className="rounded-full border border-orange-200 px-6 py-3 text-sm font-semibold text-[#6B6058] transition hover:bg-orange-50"
        >
          Cancel
        </Link>

        <button
          type="submit"
          disabled={submitting || uploadingImages}
          className="rounded-full bg-[#F97316] px-8 py-3 text-sm font-semibold text-[#24201D] transition hover:bg-[#EA580C] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting
            ? "Saving..."
            : mode === "create"
              ? "Publish Event"
              : "Update Event"}
        </button>
      </div>
    </form>
  );
}
