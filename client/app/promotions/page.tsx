"use client";

import { useEffect, useState } from "react";
import { Bricolage_Grotesque } from "next/font/google";
import {
  createPromotionBooking,
  fetchConfirmedPromotionPartners,
  resolveImageUrl,
  uploadPromotionCreative,
  type PromotionBookingConfirmation,
  type PromotionPartner,
} from "@/lib/api";

const display = Bricolage_Grotesque({ subsets: ["latin"], display: "swap" });

const PROMOTION_TYPES = [
  "Instagram Reel + Story Spotlight",
  "Instagram Story Blitz (48 Hours)",
  "WhatsApp Channel & Student Broadcast",
  "Homepage / Portal Banner Ad",
  "On-Campus Stall / Flyer Distribution",
  "Full Campus Launch Combo",
  "Custom Campaign",
];

const BUSINESS_CATEGORIES = [
  "Food & Cafe",
  "EdTech / Coaching",
  "Tech / App / SaaS",
  "Fashion & Lifestyle",
  "Events & Entertainment",
  "Student Creator / Club",
  "Other",
];

export default function BookPromotionPage() {
  const [partners, setPartners] = useState<PromotionPartner[]>([]);

  const [promotionType, setPromotionType] = useState(PROMOTION_TYPES[0]);
  const [promotionDescription, setPromotionDescription] = useState("");
  const [budget, setBudget] = useState("");
  const [brandName, setBrandName] = useState("");
  const [contactName, setContactName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [category, setCategory] = useState(BUSINESS_CATEGORIES[0]);
  const [campaignUrl, setCampaignUrl] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [creativeUrl, setCreativeUrl] = useState("");
  const [adCopy, setAdCopy] = useState("");
  const [specialRequests, setSpecialRequests] = useState("");

  const [uploadingCreative, setUploadingCreative] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [confirmation, setConfirmation] =
    useState<PromotionBookingConfirmation | null>(null);

  useEffect(() => {
    let active = true;
    fetchConfirmedPromotionPartners()
      .then((data) => {
        if (active) setPartners(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  async function handleCreativeUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setUploadingCreative(true);
    try {
      const url = await uploadPromotionCreative(file);
      setCreativeUrl(url);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to upload creative."
      );
    } finally {
      setUploadingCreative(false);
      e.target.value = "";
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!promotionDescription.trim()) {
      setError("Please describe what you want to promote.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await createPromotionBooking({
        promotionType,
        promotionDescription: promotionDescription.trim(),
        budget: budget.trim(),
        brandName: brandName.trim(),
        contactName: contactName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        category,
        campaignUrl: campaignUrl.trim(),
        preferredDate: preferredDate.trim(),
        creativeUrl: creativeUrl.trim(),
        adCopy: adCopy.trim(),
        specialRequests: specialRequests.trim(),
      });
      setConfirmation(res);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to submit your promotion request."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#FFFCF8] text-[#24201D]">
      {/* Header */}
      <section className="border-b border-orange-100 bg-gradient-to-b from-orange-50/70 to-[#FFFCF8] px-6 py-16 md:px-12">
        <div className="mx-auto max-w-5xl">
          <div className="flex items-center gap-3">
            <span className="h-px w-8 bg-[#F97316]" />
            <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#EA580C]">
              Book a Paid Promotion
            </span>
          </div>

          <h1
            className={`${display.className} mt-4 max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl`}
          >
            Tell Us What You Want to Promote.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#6B6058]">
            Fill out the promotion request form below with your campaign goals,
            promotion type, and contact details. Our Xavier&apos;s Insight team
            will review your brief and contact your business directly to
            finalize &amp; launch your campaign.
          </p>
        </div>
      </section>

      {/* Form Section */}
      <section className="mx-auto max-w-5xl px-6 py-12 md:px-12">
        {confirmation ? (
          <div className="rounded-3xl border border-emerald-200 bg-white p-8 text-center shadow-sm sm:p-12">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-2xl text-emerald-700">
              ✓
            </div>
            <h2 className={`${display.className} mt-4 text-3xl font-bold`}>
              Promotion Request Received!
            </h2>
            <p className="mt-2 text-sm text-[#6B6058]">
              Reference ID:{" "}
              <span className="font-mono font-bold text-[#EA580C]">
                {confirmation.promotionBooking.bookingRef}
              </span>
            </p>
            <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-[#75665B]">
              Thank you,{" "}
              <span className="font-semibold text-[#24201D]">
                {confirmation.promotionBooking.contactName}
              </span>
              ! Our admin team has received the brief for{" "}
              <span className="font-semibold text-[#24201D]">
                {confirmation.promotionBooking.brandName}
              </span>{" "}
              ({confirmation.promotionBooking.promotionType}) and will contact
              you on{" "}
              <span className="font-semibold text-[#24201D]">
                {confirmation.promotionBooking.phone}
              </span>{" "}
              or{" "}
              <span className="font-semibold text-[#24201D]">
                {confirmation.promotionBooking.email}
              </span>
              .
            </p>
            <button
              type="button"
              onClick={() => {
                setConfirmation(null);
                setPromotionDescription("");
                setAdCopy("");
                setSpecialRequests("");
              }}
              className="mt-7 rounded-full bg-[#F97316] px-6 py-3 text-sm font-semibold text-white hover:bg-[#EA580C]"
            >
              Submit Another Request
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="space-y-8 rounded-3xl border border-orange-200/80 bg-white p-6 shadow-sm sm:p-10"
          >
            {error && (
              <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
                {error}
              </div>
            )}

            {/* Step 1: Campaign Details */}
            <div className="space-y-5">
              <h2 className={`${display.className} text-xl font-bold`}>
                1. Describe Your Promotion
              </h2>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#75665B]">
                    Promotion Type *
                  </label>
                  <select
                    value={promotionType}
                    onChange={(e) => setPromotionType(e.target.value)}
                    className="w-full rounded-xl border border-orange-200 bg-[#FFFCF8] px-4 py-3 text-sm font-medium outline-none focus:border-[#F97316]"
                  >
                    {PROMOTION_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#75665B]">
                    Estimated Budget (₹)
                  </label>
                  <input
                    type="text"
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    placeholder="e.g., ₹5,000 or Flexible"
                    className="w-full rounded-xl border border-orange-200 bg-[#FFFCF8] px-4 py-3 text-sm outline-none focus:border-[#F97316]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#75665B]">
                  Promotion Description &amp; Goals *
                </label>
                <textarea
                  rows={4}
                  required
                  value={promotionDescription}
                  onChange={(e) => setPromotionDescription(e.target.value)}
                  placeholder="Describe your product, offer, target student audience, and what kind of promotion you want..."
                  className="w-full rounded-xl border border-orange-200 bg-[#FFFCF8] px-4 py-3 text-sm leading-relaxed outline-none focus:border-[#F97316]"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#75665B]">
                    Preferred Go-Live Date
                  </label>
                  <input
                    type="date"
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="w-full rounded-xl border border-orange-200 bg-[#FFFCF8] px-4 py-2.5 text-sm outline-none focus:border-[#F97316]"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#75665B]">
                    Upload Creative / Poster (optional)
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleCreativeUpload}
                    className="block w-full cursor-pointer rounded-xl border border-dashed border-orange-200 bg-[#FFFCF8] px-3 py-2 text-xs text-[#75665B] file:mr-3 file:rounded-lg file:border-0 file:bg-[#F97316] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white"
                  />
                  {uploadingCreative && (
                    <p className="mt-1 text-xs text-[#EA580C]">Uploading...</p>
                  )}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#75665B]">
                  Caption / Ad Copy / Student Offer (optional)
                </label>
                <input
                  type="text"
                  value={adCopy}
                  onChange={(e) => setAdCopy(e.target.value)}
                  placeholder="e.g., Flat 20% off with code XAVIER20"
                  className="w-full rounded-xl border border-orange-200 bg-[#FFFCF8] px-4 py-2.5 text-sm outline-none focus:border-[#F97316]"
                />
              </div>
            </div>

            {/* Step 2: Business & Contact Details */}
            <div className="space-y-5 border-t border-orange-100 pt-7">
              <h2 className={`${display.className} text-xl font-bold`}>
                2. Business &amp; Contact Details
              </h2>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#75665B]">
                    Brand / Business / Creator Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={brandName}
                    onChange={(e) => setBrandName(e.target.value)}
                    placeholder="e.g., BrewLab Coffee"
                    className="w-full rounded-xl border border-orange-200 bg-[#FFFCF8] px-4 py-2.5 text-sm outline-none focus:border-[#F97316]"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#75665B]">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full rounded-xl border border-orange-200 bg-[#FFFCF8] px-4 py-2.5 text-sm outline-none focus:border-[#F97316]"
                  >
                    {BUSINESS_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#75665B]">
                    Contact Person Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full rounded-xl border border-orange-200 bg-[#FFFCF8] px-4 py-2.5 text-sm outline-none focus:border-[#F97316]"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#75665B]">
                    Phone / WhatsApp *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="9876543210"
                    className="w-full rounded-xl border border-orange-200 bg-[#FFFCF8] px-4 py-2.5 text-sm outline-none focus:border-[#F97316]"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#75665B]">
                    Business Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="hello@yourbrand.com"
                    className="w-full rounded-xl border border-orange-200 bg-[#FFFCF8] px-4 py-2.5 text-sm outline-none focus:border-[#F97316]"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#75665B]">
                    Website / Instagram URL
                  </label>
                  <input
                    type="text"
                    value={campaignUrl}
                    onChange={(e) => setCampaignUrl(e.target.value)}
                    placeholder="https://instagram.com/yourbrand"
                    className="w-full rounded-xl border border-orange-200 bg-[#FFFCF8] px-4 py-2.5 text-sm outline-none focus:border-[#F97316]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#75665B]">
                  Additional Notes (optional)
                </label>
                <textarea
                  rows={2}
                  value={specialRequests}
                  onChange={(e) => setSpecialRequests(e.target.value)}
                  placeholder="Best time to call you, specific campus events to target, etc."
                  className="w-full rounded-xl border border-orange-200 bg-[#FFFCF8] px-4 py-2.5 text-sm outline-none focus:border-[#F97316]"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-orange-100 pt-6">
              <p className="text-xs text-[#75665B]">
                No upfront payment required. We&apos;ll contact your business to confirm pricing &amp; go-live dates.
              </p>

              <button
                type="submit"
                disabled={submitting || uploadingCreative}
                className="rounded-full bg-[#F97316] px-8 py-3.5 text-sm font-semibold text-white shadow-lg shadow-orange-500/20 transition hover:bg-[#EA580C] disabled:opacity-50"
              >
                {submitting ? "Submitting..." : "Submit Promotion Request →"}
              </button>
            </div>
          </form>
        )}

        {/* Confirmed Promotion Partners */}
        {partners.length > 0 && (
          <div className="mt-16">
            <h2 className={`${display.className} text-2xl font-bold`}>
              Brands Who Promoted With Us
            </h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {partners.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center gap-4 rounded-2xl border border-orange-100 bg-white p-4 shadow-sm"
                >
                  {p.creativeUrl ? (
                    <img
                      src={resolveImageUrl(p.creativeUrl)}
                      alt={p.brandName}
                      className="h-12 w-12 rounded-xl object-cover"
                    />
                  ) : (
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-50 text-sm font-bold text-[#EA580C]">
                      {p.brandName.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="truncate font-bold text-[#24201D]">
                      {p.brandName}
                    </div>
                    <div className="truncate text-xs text-[#75665B]">
                      {p.promotionTitle}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
