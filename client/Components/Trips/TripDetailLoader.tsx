
"use client";

import { use, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Bricolage_Grotesque } from "next/font/google";
import {
  createBooking,
  fetchTripBySlugOrId,
  formatDateRange,
  resolveImageUrl,
  type BookingConfirmation,
  type Trip,
} from "@/lib/api";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  display: "swap",
});

const enter =
  "motion-safe:animate-[hero-rise_0.7s_cubic-bezier(0.22,1,0.36,1)_both]";

const button =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold transition duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C2410C] focus-visible:ring-offset-2";

export default function TripDetailLoader({
  paramsPromise,
}: {
  paramsPromise: Promise<{ slug: string }>;
}) {
  const { slug } = use(paramsPromise);
  const searchParams = useSearchParams();
  const shouldAutoOpenBooking = searchParams.get("book") === "1";

  const [trip, setTrip] = useState<Trip | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const [showBookingForm, setShowBookingForm] =
    useState(shouldAutoOpenBooking);
  const [travelers, setTravelers] = useState(1);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [collegeId, setCollegeId] = useState("");
  const [specialRequests, setSpecialRequests] = useState("");
  const [bookingBusy, setBookingBusy] = useState(false);
  const [bookingError, setBookingError] = useState("");
  const [confirmation, setConfirmation] =
    useState<BookingConfirmation | null>(null);

  const bookingPanelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;

    setLoading(true);

    fetchTripBySlugOrId(slug)
      .then((data) => {
        if (!active) return;

        setActiveImageIdx(0);
        setConfirmation(null);

        if (data.status !== "published") {
          setError("This trip is currently unavailable.");
          setTrip(null);
        } else {
          setError("");
          setTrip(data);
        }
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Trip not found.");
        setTrip(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  useEffect(() => {
    if (!shouldAutoOpenBooking || !trip) return;

    const frame = requestAnimationFrame(() => {
      setShowBookingForm(true);
      bookingPanelRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    });

    return () => cancelAnimationFrame(frame);
  }, [shouldAutoOpenBooking, trip]);

  useEffect(() => {
    if (!lightboxOpen) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setLightboxOpen(false);

      if (e.key === "ArrowRight" && galleryImages.length > 1) {
        setActiveImageIdx((prev) => (prev + 1) % galleryImages.length);
      }

      if (e.key === "ArrowLeft" && galleryImages.length > 1) {
        setActiveImageIdx(
          (prev) =>
            (prev - 1 + galleryImages.length) % galleryImages.length
        );
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  });

  const galleryImages = useMemo(() => {
    if (!trip?.images?.length) return [];
    return trip.images.map(resolveImageUrl);
  }, [trip]);

  if (loading) {
    return (
      <main className="min-h-screen bg-[#FFFCF8] px-6 py-12 md:px-12">
        <div className="mx-auto max-w-7xl animate-pulse">
          <div className="h-4 w-48 rounded-full bg-orange-100" />
          <div className="mt-8 h-12 w-2/3 rounded-xl bg-orange-100" />
          <div className="mt-6 aspect-[16/7] rounded-[2rem] bg-orange-100" />
          <div className="mt-10 grid gap-8 lg:grid-cols-3">
            <div className="h-80 rounded-3xl bg-orange-100 lg:col-span-2" />
            <div className="h-80 rounded-3xl bg-orange-100" />
          </div>
        </div>
      </main>
    );
  }

  if (error || !trip) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-[#FFFCF8] px-6 py-20">
        <div className="w-full max-w-xl rounded-[2rem] border border-orange-100 bg-white p-10 text-center shadow-xl shadow-orange-900/5">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-orange-100 text-3xl text-orange-600">
            !
          </div>

          <h1
            className={`${display.className} mt-6 text-3xl font-bold text-[#24201D]`}
          >
            Trip Not Found
          </h1>

          <p className="mt-3 text-sm leading-7 text-[#786B61]">
            {error ||
              "The trip you're looking for may have been removed or unpublished."}
          </p>

          <Link
            href="/trips"
            className={`${button} mt-7 bg-[#F97316] text-white hover:bg-[#EA580C]`}
          >
            Browse All Trips →
          </Link>
        </div>
      </main>
    );
  }

  const isSoldOut = trip.availableSeats <= 0;
  const maxBookable = Math.max(1, Math.min(10, trip.availableSeats));
  const safeTravelers = Math.min(travelers, maxBookable);
  const totalAmount = trip.price * safeTravelers;
  const dateRange = formatDateRange(trip.startDate, trip.endDate);
  const activeImage = galleryImages[activeImageIdx] || "";

  async function handleBookingSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!trip || bookingBusy || isSoldOut) return;

    setBookingError("");
    setBookingBusy(true);

    try {
      const result = await createBooking({
        tripId: trip.id,
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        collegeId: collegeId.trim(),
        travelers: safeTravelers,
        specialRequests: specialRequests.trim(),
      });

      setConfirmation(result);

      setTrip((prev) =>
        prev
          ? { ...prev, availableSeats: result.updatedAvailableSeats }
          : prev
      );

      setShowBookingForm(false);
    } catch (err) {
      setBookingError(
        err instanceof Error ? err.message : "Could not complete your booking."
      );
    } finally {
      setBookingBusy(false);
    }
  }

  function handleBookNowClick() {
    setConfirmation(null);
    setShowBookingForm(true);

    bookingPanelRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
    });
  }

  const inputClass =
    "w-full rounded-xl border border-orange-100 bg-[#FFFCF8] px-4 py-3 text-sm text-[#24201D] outline-none transition placeholder:text-[#A99B90] focus:border-[#F97316] focus:ring-2 focus:ring-orange-100";

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#FFFCF8] text-[#24201D]">
      <style>{`
        @keyframes hero-rise {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes soft-fade {
          from { opacity: 0; }
          to { opacity: 1; }
        }
      `}</style>

      {/* Background Decoration */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[-200px] top-20 -z-0 h-[500px] w-[500px] rounded-full bg-orange-200/30 blur-3xl"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-6 py-10 md:px-12 md:py-12">

        {/* Breadcrumb */}
        <nav className={`${enter} flex flex-wrap items-center gap-2 text-xs font-semibold text-[#96877C]`}>
          <Link href="/" className="transition hover:text-[#EA580C]">
            Home
          </Link>
          <span>/</span>
          <Link href="/trips" className="transition hover:text-[#EA580C]">
            Trips
          </Link>
          <span>/</span>
          <span className="max-w-[200px] truncate text-[#EA580C]">
            {trip.title}
          </span>
        </nav>

        {/* Trip Header */}
        <header className={`${enter} mt-8`}>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded-full bg-orange-100 px-4 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#C2410C]">
              {trip.category}
            </span>

            {trip.featured && (
              <span className="rounded-full border border-orange-200 bg-white px-4 py-1.5 text-[11px] font-bold text-[#9A4B20]">
                ★ Featured Expedition
              </span>
            )}

            <span
              className={`rounded-full px-4 py-1.5 text-[11px] font-bold ${
                isSoldOut
                  ? "bg-red-50 text-red-600"
                  : "bg-emerald-50 text-emerald-700"
              }`}
            >
              {isSoldOut
                ? "Sold Out"
                : `${trip.availableSeats} of ${trip.totalSeats} seats open`}
            </span>
          </div>

          <h1
            className={`${display.className} mt-5 max-w-5xl text-4xl font-bold leading-[1.05] tracking-tight text-[#24201D] sm:text-5xl md:text-6xl`}
          >
            {trip.title}
          </h1>

          <p className="mt-5 max-w-3xl text-base leading-8 text-[#786B61] md:text-lg">
            {trip.shortDescription}
          </p>
        </header>

        {/* Image Gallery */}
        <section className={`${enter} mt-9 [animation-delay:100ms]`}>
          <div className="group relative overflow-hidden rounded-[2rem] border border-orange-100 bg-[#F5EDE5] shadow-xl shadow-orange-900/5">

            {activeImage ? (
              <div className="relative aspect-[16/9] max-h-[560px] w-full">
                <img
                  src={activeImage}
                  alt={`${trip.title} — photo ${activeImageIdx + 1}`}
                  onClick={() => setLightboxOpen(true)}
                  className="h-full w-full cursor-zoom-in object-cover transition duration-700 group-hover:scale-[1.01]"
                />

                {galleryImages.length > 1 && (
                  <>
                    <button
                      type="button"
                      aria-label="Previous image"
                      onClick={() =>
                        setActiveImageIdx((prev) =>
                          prev === 0 ? galleryImages.length - 1 : prev - 1
                        )
                      }
                      className="absolute left-5 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 bg-white/85 text-xl text-[#24201D] shadow-lg backdrop-blur-md transition hover:bg-[#F97316] hover:text-white"
                    >
                      ←
                    </button>

                    <button
                      type="button"
                      aria-label="Next image"
                      onClick={() =>
                        setActiveImageIdx((prev) =>
                          prev === galleryImages.length - 1 ? 0 : prev + 1
                        )
                      }
                      className="absolute right-5 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 bg-white/85 text-xl text-[#24201D] shadow-lg backdrop-blur-md transition hover:bg-[#F97316] hover:text-white"
                    >
                      →
                    </button>
                  </>
                )}

                <div className="absolute bottom-5 right-5 flex items-center gap-3 rounded-full border border-white/30 bg-black/50 px-4 py-2 text-xs font-semibold text-white backdrop-blur-md">
                  <span>
                    {activeImageIdx + 1} / {galleryImages.length}
                  </span>

                  <button
                    type="button"
                    onClick={() => setLightboxOpen(true)}
                    className="border-l border-white/30 pl-3 text-orange-200 transition hover:text-white"
                  >
                    Expand ↗
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex aspect-[16/9] max-h-[420px] w-full items-center justify-center bg-gradient-to-br from-orange-100 to-[#F5EDE5] text-lg font-semibold text-[#9A7660]">
                {trip.destination}
              </div>
            )}
          </div>

          {/* Gallery Thumbnails */}
          {galleryImages.length > 1 && (
            <div className="mt-4 flex gap-3 overflow-x-auto pb-3">
              {galleryImages.map((imgUrl, idx) => (
                <button
                  key={`${imgUrl}-${idx}`}
                  type="button"
                  aria-label={`View image ${idx + 1}`}
                  aria-pressed={idx === activeImageIdx}
                  onClick={() => setActiveImageIdx(idx)}
                  className={`relative h-20 w-32 shrink-0 overflow-hidden rounded-2xl border-2 transition duration-300 ${
                    idx === activeImageIdx
                      ? "border-[#F97316] ring-2 ring-orange-200"
                      : "border-orange-100 opacity-65 hover:opacity-100"
                  }`}
                >
                  <img
                    src={imgUrl}
                    alt={`${trip.title} thumbnail ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Main Content */}
        <div className="mt-12 grid items-start gap-10 lg:grid-cols-3">

          {/* Left Content */}
          <div className="space-y-8 lg:col-span-2">

            {/* Quick Facts */}
            <section className="grid grid-cols-2 gap-6 rounded-[2rem] border border-orange-100 bg-white p-6 shadow-sm shadow-orange-900/[0.03] sm:grid-cols-4 sm:p-7">
              {[
                { label: "Destination", value: trip.destination },
                { label: "Duration", value: trip.duration },
                { label: "Dates", value: dateRange || "Flexible Batch" },
                { label: "Group Size", value: `Max ${trip.totalSeats} travelers` },
              ].map((item) => (
                <div key={item.label}>
                  <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#A08E80]">
                    {item.label}
                  </p>
                  <p className="mt-2 text-sm font-bold leading-6 text-[#332923]">
                    {item.value}
                  </p>
                </div>
              ))}
            </section>

            {/* About Trip */}
            <section className="rounded-[2rem] border border-orange-100 bg-white p-7 shadow-sm shadow-orange-900/[0.03] sm:p-9">
              <div className="flex items-center gap-3">
                <span className="h-7 w-1 rounded-full bg-[#F97316]" />
                <h2 className={`${display.className} text-2xl font-bold text-[#24201D]`}>
                  About This Trip
                </h2>
              </div>

              <div className="mt-6 whitespace-pre-line text-sm leading-8 text-[#786B61] md:text-base">
                {trip.description}
              </div>
            </section>

            {/* Highlights & Inclusions */}
            {(trip.highlights.length > 0 || trip.inclusions.length > 0) && (
              <div className="grid gap-6 sm:grid-cols-2">

                {trip.highlights.length > 0 && (
                  <section className="rounded-[2rem] border border-orange-100 bg-white p-7 shadow-sm">
                    <h3 className={`${display.className} text-xl font-bold text-[#24201D]`}>
                      Trip Highlights
                    </h3>

                    <ul className="mt-6 space-y-4">
                      {trip.highlights.map((item, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-3 text-sm leading-6 text-[#786B61]"
                        >
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-orange-100 text-xs font-bold text-[#EA580C]">
                            ★
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}

                {trip.inclusions.length > 0 && (
                  <section className="rounded-[2rem] border border-orange-100 bg-white p-7 shadow-sm">
                    <h3 className={`${display.className} text-xl font-bold text-[#24201D]`}>
                      What's Included
                    </h3>

                    <ul className="mt-6 space-y-4">
                      {trip.inclusions.map((item, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-3 text-sm leading-6 text-[#786B61]"
                        >
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-xs font-bold text-emerald-600">
                            ✓
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
              </div>
            )}

            {/* Itinerary */}
            {trip.itinerary.length > 0 && (
              <section className="rounded-[2rem] border border-orange-100 bg-white p-7 shadow-sm sm:p-9">
                <div className="flex items-center gap-3">
                  <span className="h-7 w-1 rounded-full bg-[#F97316]" />
                  <h2 className={`${display.className} text-2xl font-bold text-[#24201D]`}>
                    Day-by-Day Itinerary
                  </h2>
                </div>

                <div className="relative mt-8 space-y-5">
                  {trip.itinerary.map((dayItem, idx) => (
                    <div
                      key={idx}
                      className="relative rounded-2xl border border-orange-100 bg-[#FFFCF8] p-5 transition duration-300 hover:border-orange-200 hover:shadow-md hover:shadow-orange-900/5 sm:p-6"
                    >
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="rounded-full bg-[#F97316] px-4 py-1.5 text-[10px] font-bold uppercase tracking-wider text-white">
                          {dayItem.day || `Day ${idx + 1}`}
                        </span>

                        <h3 className="text-base font-bold text-[#332923]">
                          {dayItem.title}
                        </h3>
                      </div>

                      {dayItem.details && (
                        <p className="mt-4 text-sm leading-7 text-[#786B61]">
                          {dayItem.details}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Booking Sidebar */}
          <aside className="lg:col-span-1">
            <div
              ref={bookingPanelRef}
              className="sticky top-24 overflow-hidden rounded-[2rem] border border-orange-200/80 bg-white shadow-xl shadow-orange-900/[0.07]"
            >
              {/* Booking Card Header */}
              <div className="bg-gradient-to-br from-orange-50 via-[#FFFCF8] to-orange-100/70 p-7">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-[0.17em] text-[#9B7861]">
                      Price per traveler
                    </span>

                    <div className={`${display.className} mt-2 text-4xl font-bold tracking-tight text-[#24201D]`}>
                      ₹{trip.price.toLocaleString("en-IN")}
                    </div>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1.5 text-[10px] font-bold ${
                      isSoldOut
                        ? "bg-red-100 text-red-700"
                        : "bg-emerald-100 text-emerald-700"
                    }`}
                  >
                    {isSoldOut ? "Sold Out" : `${trip.availableSeats} left`}
                  </span>
                </div>

                <div className="mt-6 flex items-center gap-2 border-t border-orange-200/70 pt-5 text-xs text-[#8C7666]">
                  <span className="text-[#F97316]">✦</span>
                  Limited seats available for this trip
                </div>
              </div>

              <div className="p-6 sm:p-7">

                {/* Booking Confirmation */}
                {confirmation ? (
                  <div className="space-y-4 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-emerald-700">
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-100">
                        ✓
                      </span>
                      Booking Confirmed!
                    </div>

                    <div className="rounded-xl border border-emerald-200 bg-white p-4">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#9B7861]">
                        Booking Reference
                      </p>
                      <p className="mt-1 break-all text-xl font-bold text-[#24201D]">
                        {confirmation.booking.bookingRef}
                      </p>
                    </div>

                    <p className="text-sm leading-7 text-[#62584E]">
                      Thank you,{" "}
                      <span className="font-bold text-[#24201D]">
                        {confirmation.booking.fullName}
                      </span>
                      ! Your reservation for{" "}
                      <span className="font-bold">
                        {confirmation.booking.travelers} traveler
                        {confirmation.booking.travelers === 1 ? "" : "s"}
                      </span>{" "}
                      (Total: ₹
                      {confirmation.booking.totalAmount.toLocaleString("en-IN")})
                      is confirmed.
                    </p>

                    <p className="text-xs leading-6 text-[#8C7666]">
                      Confirmation logged under {confirmation.booking.email}.
                    </p>

                    <div className="flex flex-col gap-3 pt-2">
                      {!isSoldOut && (
                        <button
                          type="button"
                          onClick={() => {
                            setConfirmation(null);
                            setShowBookingForm(true);
                          }}
                          className={`${button} w-full border border-orange-200 bg-white text-[#9A4B20] hover:bg-orange-50`}
                        >
                          Book Another Spot
                        </button>
                      )}

                      <Link
                        href="/trips"
                        className={`${button} w-full bg-[#F97316] text-white hover:bg-[#EA580C]`}
                      >
                        Explore More Trips →
                      </Link>
                    </div>
                  </div>
                ) : (
                  <>
                    {/* Traveler Counter */}
                    {!isSoldOut && (
                      <div className="rounded-2xl border border-orange-100 bg-[#FFFCF8] p-5">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-semibold text-[#55463C]">
                            Travelers
                          </span>

                          <div className="flex items-center gap-4">
                            <button
                              type="button"
                              aria-label="Remove traveler"
                              disabled={safeTravelers <= 1}
                              onClick={() =>
                                setTravelers((prev) => Math.max(1, prev - 1))
                              }
                              className="flex h-9 w-9 items-center justify-center rounded-full border border-orange-200 text-lg font-semibold text-[#9A4B20] transition hover:bg-orange-100 disabled:opacity-30"
                            >
                              −
                            </button>

                            <span className="w-5 text-center text-base font-bold text-[#24201D]">
                              {safeTravelers}
                            </span>

                            <button
                              type="button"
                              aria-label="Add traveler"
                              disabled={safeTravelers >= maxBookable}
                              onClick={() =>
                                setTravelers((prev) =>
                                  Math.min(maxBookable, prev + 1)
                                )
                              }
                              className="flex h-9 w-9 items-center justify-center rounded-full border border-orange-200 text-lg font-semibold text-[#9A4B20] transition hover:bg-orange-100 disabled:opacity-30"
                            >
                              +
                            </button>
                          </div>
                        </div>

                        <div className="mt-5 flex items-center justify-between border-t border-orange-100 pt-4">
                          <span className="text-xs font-medium text-[#8C7666]">
                            Total Amount
                          </span>

                          <span className={`${display.className} text-2xl font-bold text-[#EA580C]`}>
                            ₹{totalAmount.toLocaleString("en-IN")}
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Booking Button / Form */}
                    {!showBookingForm ? (
                      <button
                        type="button"
                        disabled={isSoldOut}
                        onClick={handleBookNowClick}
                        className="mt-6 flex min-h-14 w-full items-center justify-center gap-3 rounded-full bg-[#F97316] px-6 text-sm font-bold text-white shadow-lg shadow-orange-500/20 transition duration-300 hover:-translate-y-0.5 hover:bg-[#EA580C] disabled:cursor-not-allowed disabled:bg-neutral-200 disabled:text-neutral-500 disabled:shadow-none"
                      >
                        {isSoldOut ? "Sold Out" : "Book Now →"}
                      </button>
                    ) : (
                      <form
                        onSubmit={handleBookingSubmit}
                        className="mt-6 space-y-4"
                      >
                        <div className="flex items-center justify-between">
                          <h3 className={`${display.className} text-lg font-bold text-[#24201D]`}>
                            Traveler Details
                          </h3>

                          <button
                            type="button"
                            onClick={() => setShowBookingForm(false)}
                            className="text-xs font-semibold text-[#9B7861] transition hover:text-[#EA580C]"
                          >
                            Hide ✕
                          </button>
                        </div>

                        {bookingError && (
                          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs leading-6 text-red-700">
                            {bookingError}
                          </div>
                        )}

                        <input
                          type="text"
                          required
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="Full Name *"
                          className={inputClass}
                        />

                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="Email Address *"
                          className={inputClass}
                        />

                        <input
                          type="tel"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="Phone / WhatsApp Number *"
                          className={inputClass}
                        />

                        <input
                          type="text"
                          value={collegeId}
                          onChange={(e) => setCollegeId(e.target.value)}
                          placeholder="College ID / Department (Optional)"
                          className={inputClass}
                        />

                        <textarea
                          rows={3}
                          value={specialRequests}
                          onChange={(e) => setSpecialRequests(e.target.value)}
                          placeholder="Roommate preferences, dietary notes, etc."
                          className={`${inputClass} resize-none`}
                        />

                        <button
                          type="submit"
                          disabled={bookingBusy || isSoldOut}
                          className="flex min-h-14 w-full items-center justify-center rounded-full bg-[#F97316] px-5 text-sm font-bold text-white shadow-lg shadow-orange-500/20 transition hover:bg-[#EA580C] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {bookingBusy
                            ? "Confirming..."
                            : `Confirm Booking · ₹${totalAmount.toLocaleString("en-IN")}`}
                        </button>
                      </form>
                    )}
                  </>
                )}

                <div className="mt-6 border-t border-orange-100 pt-5">
                  <p className="text-center text-[11px] leading-6 text-[#9B8B7E]">
                    <span className="text-[#F97316]">✦</span> Instant seat
                    confirmation · Verified stays & student trip captains
                  </p>
                </div>
              </div>
            </div>
          </aside>
        </div>

        {/* Bottom Footer */}
        <div className="mt-16 border-t border-orange-200/70 py-7">
          <p className="text-center text-[10px] font-bold tracking-[0.2em] text-[#9B8B7E] md:text-xs">
            SOCIAL INSIGHT · TRIPS · CAMPUS EXPERIENCES
          </p>
        </div>
      </div>

      {/* Lightbox */}
      {lightboxOpen && activeImage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Trip image viewer"
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#17110D]/95 p-4 backdrop-blur-md motion-safe:animate-[soft-fade_0.2s_ease-out]"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90vh] max-w-6xl"
          >
            <img
              src={activeImage}
              alt={`${trip.title} full view`}
              className="max-h-[85vh] max-w-full rounded-2xl object-contain"
            />

            {galleryImages.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Previous image"
                  onClick={() =>
                    setActiveImageIdx((prev) =>
                      prev === 0 ? galleryImages.length - 1 : prev - 1
                    )
                  }
                  className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-xl text-[#24201D] transition hover:bg-[#F97316] hover:text-white"
                >
                  ←
                </button>

                <button
                  type="button"
                  aria-label="Next image"
                  onClick={() =>
                    setActiveImageIdx((prev) =>
                      prev === galleryImages.length - 1 ? 0 : prev + 1
                    )
                  }
                  className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-xl text-[#24201D] transition hover:bg-[#F97316] hover:text-white"
                >
                  →
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              className="absolute right-3 top-3 rounded-full bg-white px-5 py-2 text-xs font-bold text-[#24201D] shadow-lg transition hover:bg-[#F97316] hover:text-white"
            >
              Close ✕
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
