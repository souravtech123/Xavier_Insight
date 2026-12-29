"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  createAd,
  resolveImageUrl,
  updateAd,
  uploadImageFile,
  type SiteAd,
  type SiteAdInput,
} from "@/lib/api";

interface AdFormProps {
  mode: "create" | "edit";
  initialAd?: SiteAd;
}

export default function AdForm({ mode, initialAd }: AdFormProps) {
  const router = useRouter();

  const [title, setTitle] = useState(initialAd?.title ?? "");
  const [subtitle, setSubtitle] = useState(initialAd?.subtitle ?? "");
  const [advertiserName, setAdvertiserName] = useState(
    initialAd?.advertiserName ?? "Xavier's Insight"
  );
  const [adType, setAdType] = useState<SiteAd["adType"]>(
    initialAd?.adType ?? "festive"
  );
  const [placement, setPlacement] = useState(
    initialAd?.placement ?? "home-banner"
  );
  const [imageUrl, setImageUrl] = useState(initialAd?.imageUrl ?? "");
  const [ctaLabel, setCtaLabel] = useState(initialAd?.ctaLabel ?? "Explore Now");
  const [targetUrl, setTargetUrl] = useState(initialAd?.targetUrl ?? "/events");
  const [revenueAmount, setRevenueAmount] = useState(
    initialAd ? String(initialAd.revenueAmount) : "0"
  );
  const [startDate, setStartDate] = useState(initialAd?.startDate ?? "");
  const [endDate, setEndDate] = useState(initialAd?.endDate ?? "");
  const [status, setStatus] = useState<"published" | "draft">(
    initialAd?.status ?? "published"
  );
  const [featured, setFeatured] = useState(initialAd?.featured ?? true);

  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setUploading(true);
    try {
      const url = await uploadImageFile(file);
      setImageUrl(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to upload ad creative.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    if (!title.trim() || !advertiserName.trim()) {
      setError("Ad headline and advertiser / brand name are required.");
      return;
    }

    const payload: SiteAdInput = {
      title: title.trim(),
      subtitle: subtitle.trim(),
      advertiserName: advertiserName.trim(),
      adType,
      placement,
      imageUrl: imageUrl.trim(),
      ctaLabel: ctaLabel.trim() || "Learn More",
      targetUrl: targetUrl.trim(),
      revenueAmount: Math.max(0, Number(revenueAmount) || 0),
      startDate: startDate.trim(),
      endDate: endDate.trim(),
      status,
      featured,
    };

    setSubmitting(true);
    try {
      if (mode === "create") {
        await createAd(payload);
        setSuccessMsg("Ad published! Redirecting...");
        setTimeout(() => router.push("/ads"), 600);
      } else if (initialAd) {
        await updateAd(initialAd.id, payload);
        setSuccessMsg("Ad updated! Redirecting...");
        setTimeout(() => router.push("/ads"), 600);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save ad.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/ads"
            className="text-xs font-semibold uppercase tracking-widest text-[#EA580C] hover:text-[#C2410C]"
          >
            ← Back to Ads Manager
          </Link>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#24201D]">
            {mode === "create"
              ? "Publish Festive or Company Ad"
              : "Edit Published Ad"}
          </h1>
          <p className="mt-1 text-sm text-[#75665B]">
            Publish Happy New Year greetings, festive banners, or paid company ads for platform revenue.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/ads"
            className="rounded-full border border-orange-200 bg-white px-5 py-2.5 text-sm font-semibold text-[#75665B] hover:bg-orange-50"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting || uploading}
            className="rounded-full bg-[#F97316] px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-orange-500/20 hover:bg-[#EA580C] disabled:opacity-50"
          >
            {submitting
              ? "Saving..."
              : mode === "create"
                ? "Publish Ad"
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
            <h2 className="text-lg font-bold text-[#24201D]">Ad Copy &amp; Creative</h2>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#75665B]">
                Headline / Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Happy New Year 2027 — Wishing Every Xaverian a Bold Year Ahead!"
                className="w-full rounded-xl border border-orange-200 bg-[#FFFCF8] px-4 py-2.5 text-sm text-[#24201D] outline-none focus:border-[#F97316]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#75665B]">
                Subtitle / Offer Description
              </label>
              <textarea
                rows={3}
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="Describe the festive wish, company offer, or discount code..."
                className="w-full rounded-xl border border-orange-200 bg-[#FFFCF8] px-4 py-2.5 text-sm text-[#24201D] outline-none focus:border-[#F97316]"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#75665B]">
                  CTA Button Label
                </label>
                <input
                  type="text"
                  value={ctaLabel}
                  onChange={(e) => setCtaLabel(e.target.value)}
                  placeholder="e.g., Claim Offer, Explore 2027"
                  className="w-full rounded-xl border border-orange-200 bg-[#FFFCF8] px-4 py-2.5 text-sm text-[#24201D] outline-none focus:border-[#F97316]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#75665B]">
                  Target Link (URL or /path)
                </label>
                <input
                  type="text"
                  value={targetUrl}
                  onChange={(e) => setTargetUrl(e.target.value)}
                  placeholder="e.g., /events or https://company.com"
                  className="w-full rounded-xl border border-orange-200 bg-[#FFFCF8] px-4 py-2.5 text-sm text-[#24201D] outline-none focus:border-[#F97316]"
                />
              </div>
            </div>

            <div className="space-y-3 border-t border-orange-100 pt-4">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#75665B]">
                Banner / Ad Creative Image
              </label>
              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-orange-50 px-5 py-2.5 text-xs font-semibold text-[#EA580C] ring-1 ring-orange-200 hover:bg-orange-100">
                  {uploading ? "Uploading..." : "+ Upload Ad Banner"}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
                <input
                  type="text"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="Or paste image URL / /uploads/..."
                  className="min-w-0 flex-1 rounded-full border border-orange-200 bg-[#FFFCF8] px-4 py-2 text-xs text-[#24201D] outline-none focus:border-[#F97316]"
                />
              </div>

              {imageUrl && (
                <div className="relative aspect-[16/7] overflow-hidden rounded-2xl border border-orange-100 bg-orange-50">
                  <img
                    src={resolveImageUrl(imageUrl)}
                    alt="Ad preview"
                    className="h-full w-full object-cover"
                  />
                </div>
              )}
            </div>
          </section>
        </div>

        <div className="space-y-6">
          <section className="space-y-4 rounded-3xl border border-orange-100 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-[#24201D]">Campaign &amp; Revenue</h2>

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
                Ad Category
              </label>
              <select
                value={adType}
                onChange={(e) => setAdType(e.target.value as SiteAd["adType"])}
                className="w-full rounded-xl border border-orange-200 bg-[#FFFCF8] px-3.5 py-2.5 text-sm text-[#24201D] outline-none focus:border-[#F97316]"
              >
                <option value="festive">Festive Greeting (e.g., Happy New Year)</option>
                <option value="company">Company / Brand Ad (Revenue)</option>
                <option value="announcement">Platform Announcement</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#75665B]">
                Advertiser / Company Name *
              </label>
              <input
                type="text"
                required
                value={advertiserName}
                onChange={(e) => setAdvertiserName(e.target.value)}
                placeholder="e.g., NovaCloud Systems or Xavier's Insight"
                className="w-full rounded-xl border border-orange-200 bg-[#FFFCF8] px-3.5 py-2.5 text-sm text-[#24201D] outline-none focus:border-[#F97316]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#75665B]">
                Ad Revenue Amount (₹)
              </label>
              <input
                type="number"
                min={0}
                value={revenueAmount}
                onChange={(e) => setRevenueAmount(e.target.value)}
                className="w-full rounded-xl border border-orange-200 bg-[#FFFCF8] px-3.5 py-2.5 text-sm text-[#24201D] outline-none focus:border-[#F97316]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#75665B]">
                Placement
              </label>
              <select
                value={placement}
                onChange={(e) => setPlacement(e.target.value)}
                className="w-full rounded-xl border border-orange-200 bg-[#FFFCF8] px-3.5 py-2.5 text-sm text-[#24201D] outline-none focus:border-[#F97316]"
              >
                <option value="home-banner">Home Page Spotlight Banner</option>
                <option value="top-strip">Top Announcement Strip</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#75665B]">
                  Start Date
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full rounded-xl border border-orange-200 bg-[#FFFCF8] px-3 py-2 text-xs text-[#24201D] outline-none focus:border-[#F97316]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#75665B]">
                  End Date
                </label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full rounded-xl border border-orange-200 bg-[#FFFCF8] px-3 py-2 text-xs text-[#24201D] outline-none focus:border-[#F97316]"
                />
              </div>
            </div>

            <label className="flex cursor-pointer items-center justify-between border-t border-orange-100 pt-4">
              <div>
                <div className="text-sm font-semibold text-[#24201D]">Featured Banner</div>
                <div className="text-xs text-[#75665B]">Show prominently on Home</div>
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
