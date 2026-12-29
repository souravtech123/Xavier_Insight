"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bricolage_Grotesque } from "next/font/google";

const display = Bricolage_Grotesque({ subsets: ["latin"], display: "swap" });
import {
  createTrip,
  updateTrip,
  uploadImageFile,
  resolveImageUrl,
  type ItineraryDay,
  type Trip,
  type TripInput,
} from "@/lib/api";

const CATEGORIES = [
  "Adventure",
  "Mountain",
  "Beach",
  "Heritage",
  "Camping",
  "Weekend",
  "Cultural",
];

interface TripFormProps {
  mode: "create" | "edit";
  initialTrip?: Trip;
}

export default function TripForm({ mode, initialTrip }: TripFormProps) {
  const router = useRouter();

  const [title, setTitle] = useState(initialTrip?.title ?? "");
  const [slug, setSlug] = useState(initialTrip?.slug ?? "");
  const [destination, setDestination] = useState(initialTrip?.destination ?? "");
  const [category, setCategory] = useState(initialTrip?.category ?? "Adventure");
  const [duration, setDuration] = useState(initialTrip?.duration ?? "");
  const [startDate, setStartDate] = useState(initialTrip?.startDate ?? "");
  const [endDate, setEndDate] = useState(initialTrip?.endDate ?? "");
  const [price, setPrice] = useState(
    initialTrip ? String(initialTrip.price) : "4999"
  );
  const [totalSeats, setTotalSeats] = useState(
    initialTrip ? String(initialTrip.totalSeats) : "30"
  );
  const [availableSeats, setAvailableSeats] = useState(
    initialTrip ? String(initialTrip.availableSeats) : "30"
  );
  const [status, setStatus] = useState<"published" | "draft">(
    initialTrip?.status ?? "published"
  );
  const [featured, setFeatured] = useState(initialTrip?.featured ?? false);
  const [shortDescription, setShortDescription] = useState(
    initialTrip?.shortDescription ?? ""
  );
  const [description, setDescription] = useState(initialTrip?.description ?? "");

  const [images, setImages] = useState<string[]>(initialTrip?.images ?? []);
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [uploadingImages, setUploadingImages] = useState(false);

  const [highlights, setHighlights] = useState<string[]>(
    initialTrip?.highlights?.length ? initialTrip.highlights : [""]
  );
  const [inclusions, setInclusions] = useState<string[]>(
    initialTrip?.inclusions?.length ? initialTrip.inclusions : [""]
  );
  const [itinerary, setItinerary] = useState<ItineraryDay[]>(
    initialTrip?.itinerary?.length
      ? initialTrip.itinerary
      : [{ day: "Day 1", title: "", details: "" }]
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
      const uploadedUrls: string[] = [];
      for (const file of files) {
        const url = await uploadImageFile(file);
        uploadedUrls.push(url);
      }
      setImages((prev) => [...prev, ...uploadedUrls]);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to upload selected image(s)."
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

  function updateItineraryItem(
    index: number,
    field: keyof ItineraryDay,
    value: string
  ) {
    setItinerary((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    );
  }

  function addItineraryDay() {
    setItinerary((prev) => [
      ...prev,
      { day: `Day ${prev.length + 1}`, title: "", details: "" },
    ]);
  }

  function removeItineraryDay(index: number) {
    setItinerary((prev) => {
      const next = prev.filter((_, i) => i !== index);
      return next.length > 0 ? next : [{ day: "Day 1", title: "", details: "" }];
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    const parsedPrice = Number(price);
    const parsedTotalSeats = Number(totalSeats);
    const parsedAvailableSeats = Number(availableSeats);

    if (!title.trim() || !destination.trim() || !duration.trim()) {
      setError("Title, destination, and duration are required.");
      return;
    }
    if (!shortDescription.trim() || !description.trim()) {
      setError("Both short summary and full trip description are required.");
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      setError("Please enter a valid trip price.");
      return;
    }
    if (!Number.isInteger(parsedTotalSeats) || parsedTotalSeats < 1) {
      setError("Total seats must be at least 1.");
      return;
    }
    if (!Number.isInteger(parsedAvailableSeats) || parsedAvailableSeats < 0) {
      setError("Available seats must be 0 or greater.");
      return;
    }

    const payload: TripInput = {
      ...(slug.trim() ? { slug: slug.trim() } : {}),
      title: title.trim(),
      shortDescription: shortDescription.trim(),
      description: description.trim(),
      destination: destination.trim(),
      duration: duration.trim(),
      startDate: startDate.trim(),
      endDate: endDate.trim(),
      price: parsedPrice,
      totalSeats: parsedTotalSeats,
      availableSeats: Math.min(parsedAvailableSeats, parsedTotalSeats),
      category,
      highlights: highlights.map((h) => h.trim()).filter(Boolean),
      inclusions: inclusions.map((inc) => inc.trim()).filter(Boolean),
      itinerary: itinerary.filter((d) => d.title.trim() || d.details.trim()),
      images,
      status,
      featured,
    };

    setSubmitting(true);
    try {
      if (mode === "create") {
        await createTrip(payload);
        router.push("/");
        router.refresh();
      } else if (initialTrip) {
        const updated = await updateTrip(initialTrip.id, payload);
        setSlug(updated.slug);
        setSuccessMsg("Trip updated and saved successfully.");
        router.refresh();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save trip.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className={`${display.className} space-y-8 text-[#24201D]`}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/"
            className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9A887A] transition hover:text-[#C2410C]"
          >
            ← Back to Trips Manager
          </Link>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#24201D] sm:text-4xl">
            {mode === "create" ? "Create New Trip" : `Edit Trip: ${initialTrip?.title}`}
          </h1>
          <p className="mt-2 text-sm leading-7 text-[#7C6A5C]">
            Configure trip story, gallery images, pricing, and live booking capacity.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/"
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
                ? "Publish Trip"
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

      {/* Core Information */}
      <section className="rounded-3xl border border-orange-200/70 bg-white/90 p-6 shadow-[0_12px_40px_rgba(124,74,35,0.06)] sm:p-8">
        <h2 className="text-xl font-bold tracking-tight text-[#24201D]">Trip Overview & Logistics</h2>
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#7C6A5C]">
              Trip Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Manali & Solang Winter Expedition"
              className="w-full rounded-xl border border-orange-200/70 bg-white px-4 py-3 text-sm text-[#24201D] shadow-sm shadow-orange-950/[0.02] outline-none transition placeholder:text-[#B3A397] focus:border-[#F97316] focus:ring-4 focus:ring-orange-100"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#7C6A5C]">
              Destination *
            </label>
            <input
              type="text"
              required
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              placeholder="e.g. Manali, Himachal Pradesh"
              className="w-full rounded-xl border border-orange-200/70 bg-white px-4 py-3 text-sm text-[#24201D] shadow-sm shadow-orange-950/[0.02] outline-none transition placeholder:text-[#B3A397] focus:border-[#F97316] focus:ring-4 focus:ring-orange-100"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#7C6A5C]">
              Duration *
            </label>
            <input
              type="text"
              required
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              placeholder="e.g. 5 Days / 4 Nights"
              className="w-full rounded-xl border border-orange-200/70 bg-white px-4 py-3 text-sm text-[#24201D] shadow-sm shadow-orange-950/[0.02] outline-none transition placeholder:text-[#B3A397] focus:border-[#F97316] focus:ring-4 focus:ring-orange-100"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#7C6A5C]">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-orange-200/70 bg-white px-4 py-3 text-sm text-[#24201D] shadow-sm shadow-orange-950/[0.02] outline-none transition placeholder:text-[#B3A397] focus:border-[#F97316] focus:ring-4 focus:ring-orange-100"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#7C6A5C]">
              URL Slug (Optional — auto-generated if blank)
            </label>
            <input
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="manali-winter-expedition"
              className="w-full rounded-xl border border-orange-200/70 bg-white px-4 py-3 font-mono text-sm text-[#4A4038] outline-none transition focus:border-[#F97316]"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#7C6A5C]">
              Start Date
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full rounded-xl border border-orange-200/70 bg-white px-4 py-3 text-sm text-[#24201D] shadow-sm shadow-orange-950/[0.02] outline-none transition placeholder:text-[#B3A397] focus:border-[#F97316] focus:ring-4 focus:ring-orange-100"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#7C6A5C]">
              End Date
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full rounded-xl border border-orange-200/70 bg-white px-4 py-3 text-sm text-[#24201D] shadow-sm shadow-orange-950/[0.02] outline-none transition placeholder:text-[#B3A397] focus:border-[#F97316] focus:ring-4 focus:ring-orange-100"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#7C6A5C]">
              Price per Traveler (₹) *
            </label>
            <input
              type="number"
              min="0"
              step="1"
              required
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="w-full rounded-xl border border-orange-200/70 bg-white px-4 py-3 text-sm text-[#24201D] shadow-sm shadow-orange-950/[0.02] outline-none transition placeholder:text-[#B3A397] focus:border-[#F97316] focus:ring-4 focus:ring-orange-100"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#7C6A5C]">
                Total Seats *
              </label>
              <input
                type="number"
                min="1"
                step="1"
                required
                value={totalSeats}
                onChange={(e) => {
                  const val = e.target.value;
                  setTotalSeats(val);
                  if (mode === "create") setAvailableSeats(val);
                }}
                className="w-full rounded-xl border border-orange-200/70 bg-white px-4 py-3 text-sm text-[#24201D] shadow-sm shadow-orange-950/[0.02] outline-none transition placeholder:text-[#B3A397] focus:border-[#F97316] focus:ring-4 focus:ring-orange-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#7C6A5C]">
                Available Seats *
              </label>
              <input
                type="number"
                min="0"
                step="1"
                required
                value={availableSeats}
                onChange={(e) => setAvailableSeats(e.target.value)}
                className="w-full rounded-xl border border-orange-200/70 bg-white px-4 py-3 text-sm text-[#24201D] shadow-sm shadow-orange-950/[0.02] outline-none transition placeholder:text-[#B3A397] focus:border-[#F97316] focus:ring-4 focus:ring-orange-100"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#7C6A5C]">
              Visibility Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as "published" | "draft")}
              className="w-full rounded-xl border border-orange-200/70 bg-white px-4 py-3 text-sm text-[#24201D] shadow-sm shadow-orange-950/[0.02] outline-none transition placeholder:text-[#B3A397] focus:border-[#F97316] focus:ring-4 focus:ring-orange-100"
            >
              <option value="published">Published (Visible on Consumer Site)</option>
              <option value="draft">Draft (Hidden from Consumers)</option>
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
              Feature this trip on Landing Page
            </label>
          </div>
        </div>
      </section>

      {/* Descriptions */}
      <section className="rounded-3xl border border-orange-200/70 bg-white/90 p-6 shadow-[0_12px_40px_rgba(124,74,35,0.06)] sm:p-8">
        <h2 className="text-xl font-bold tracking-tight text-[#24201D]">Descriptions</h2>
        <div className="mt-5 space-y-5">
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#7C6A5C]">
              Short Summary (Shown on Trip Listing Cards) *
            </label>
            <textarea
              required
              rows={2}
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              placeholder="A crisp 1–2 sentence hook that excites students to explore this trip..."
              className="w-full rounded-xl border border-orange-200/70 bg-white px-4 py-3 text-sm text-[#24201D] shadow-sm shadow-orange-950/[0.02] outline-none transition placeholder:text-[#B3A397] focus:border-[#F97316] focus:ring-4 focus:ring-orange-100"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#7C6A5C]">
              Full Trip Description (Shown on Unique Trip Page) *
            </label>
            <textarea
              required
              rows={6}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Share the complete story, vibe, stay quality, activities, and what makes this trip unforgettable..."
              className="w-full rounded-xl border border-orange-200/70 bg-white px-4 py-3 text-sm leading-relaxed text-[#24201D] outline-none transition focus:border-[#F97316]"
            />
          </div>
        </div>
      </section>

      {/* Gallery Images */}
      <section className="rounded-3xl border border-orange-200/70 bg-white/90 p-6 shadow-[0_12px_40px_rgba(124,74,35,0.06)] sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-[#24201D]">Trip Images Gallery</h2>
            <p className="mt-1 text-xs text-[#7C6A5C]">
              Upload photos directly or paste image URLs. The first image is used as the trip cover.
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
            placeholder="Or paste an image URL (https://... or /uploads/...)"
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
            No images added yet. Upload photos or paste image URLs to build the trip gallery.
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
                    alt={`Trip preview ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                  {idx === 0 && (
                    <span className="absolute left-3 top-3 rounded-full bg-[#F97316] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#24201D]">
                      Cover Image
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 px-3 py-2.5 text-xs">
                  <span className="truncate text-[#7C6A5C]">{img}</span>
                  <div className="flex shrink-0 items-center gap-2">
                    {idx > 0 && (
                      <button
                        type="button"
                        onClick={() => moveImageAsCover(idx)}
                        className="rounded-lg bg-white/10 px-2.5 py-1 font-medium text-[#4A4038] transition hover:bg-[#F97316] hover:text-[#24201D]"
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

      {/* Highlights & Inclusions */}
      <div className="grid gap-8 lg:grid-cols-2">
        <section className="rounded-3xl border border-orange-200/70 bg-white/90 p-6 shadow-[0_12px_40px_rgba(124,74,35,0.06)] sm:p-8">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold tracking-tight text-[#24201D]">Trip Highlights</h2>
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
                  type="text"
                  value={item}
                  onChange={(e) => updateListItem(setHighlights, idx, e.target.value)}
                  placeholder="e.g. Bonfire & Acoustic Night"
                  className="flex-1 rounded-xl border border-orange-200/70 bg-white px-3.5 py-2.5 text-sm text-[#24201D] shadow-sm outline-none placeholder:text-[#B3A397] focus:border-[#F97316] focus:ring-4 focus:ring-orange-100"
                />
                <button
                  type="button"
                  onClick={() => removeListItem(setHighlights, idx)}
                  className="rounded-xl border border-orange-200/70 px-3 text-xs text-[#7C6A5C] hover:border-red-200 hover:text-red-700"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-3xl border border-orange-200/70 bg-white/90 p-6 shadow-[0_12px_40px_rgba(124,74,35,0.06)] sm:p-8">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold tracking-tight text-[#24201D]">What&apos;s Included</h2>
            <button
              type="button"
              onClick={() => addListItem(setInclusions)}
              className="rounded-full border border-orange-200 px-3.5 py-1.5 text-xs font-semibold text-[#C2410C] transition hover:border-[#F97316]"
            >
              + Add Inclusion
            </button>
          </div>
          <div className="mt-4 space-y-3">
            {inclusions.map((item, idx) => (
              <div key={idx} className="flex gap-2">
                <input
                  type="text"
                  value={item}
                  onChange={(e) => updateListItem(setInclusions, idx, e.target.value)}
                  placeholder="e.g. AC Volvo Transfers & Breakfast"
                  className="flex-1 rounded-xl border border-orange-200/70 bg-white px-3.5 py-2.5 text-sm text-[#24201D] shadow-sm outline-none placeholder:text-[#B3A397] focus:border-[#F97316] focus:ring-4 focus:ring-orange-100"
                />
                <button
                  type="button"
                  onClick={() => removeListItem(setInclusions, idx)}
                  className="rounded-xl border border-orange-200/70 px-3 text-xs text-[#7C6A5C] hover:border-red-200 hover:text-red-700"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Itinerary */}
      <section className="rounded-3xl border border-orange-200/70 bg-white/90 p-6 shadow-[0_12px_40px_rgba(124,74,35,0.06)] sm:p-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-[#24201D]">Day-by-Day Itinerary</h2>
            <p className="mt-1 text-xs text-[#7C6A5C]">
              Help students visualize the trip schedule day by day.
            </p>
          </div>
          <button
            type="button"
            onClick={addItineraryDay}
            className="rounded-full border border-orange-200 px-4 py-2 text-xs font-semibold text-[#C2410C] transition hover:border-[#F97316]"
          >
            + Add Day
          </button>
        </div>

        <div className="mt-5 space-y-4">
          {itinerary.map((dayItem, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-orange-200/70 bg-white p-4 sm:p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-1 flex-wrap gap-3">
                  <input
                    type="text"
                    value={dayItem.day}
                    onChange={(e) =>
                      updateItineraryItem(idx, "day", e.target.value)
                    }
                    placeholder="Day 1"
                    className="w-28 rounded-xl border border-orange-200/70 bg-[#FFF9F3] px-3 py-2 text-sm font-semibold text-[#C2410C] outline-none focus:border-[#F97316]"
                  />
                  <input
                    type="text"
                    value={dayItem.title}
                    onChange={(e) =>
                      updateItineraryItem(idx, "title", e.target.value)
                    }
                    placeholder="Day headline (e.g. Arrival & Old Manali Walk)"
                    className="min-w-[220px] flex-1 rounded-xl border border-orange-200/70 bg-[#FFF9F3] px-3.5 py-2 text-sm text-[#24201D] outline-none focus:border-[#F97316]"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => removeItineraryDay(idx)}
                  className="rounded-xl border border-orange-200/70 px-3 py-2 text-xs text-[#7C6A5C] hover:border-red-200 hover:text-red-700"
                >
                  Remove Day
                </button>
              </div>
              <textarea
                rows={2}
                value={dayItem.details}
                onChange={(e) =>
                  updateItineraryItem(idx, "details", e.target.value)
                }
                placeholder="Describe activities, stays, and highlights for this day..."
                className="mt-3 w-full rounded-xl border border-orange-200/70 bg-[#FFF9F3] px-3.5 py-2.5 text-sm text-[#4A4038] outline-none focus:border-[#F97316]"
              />
            </div>
          ))}
        </div>
      </section>

      <div className="flex justify-end gap-3 pb-8">
        <Link
          href="/"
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
              ? "Publish Trip"
              : "Update Trip"}
        </button>
      </div>
    </form>
  );
}
