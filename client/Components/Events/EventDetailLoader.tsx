
"use client";

import { use, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Bricolage_Grotesque } from "next/font/google";
import { useSearchParams } from "next/navigation";

import {
  createEventRegistration,
  fetchEventBySlugOrId,
  formatEventDate,
  resolveImageUrl,
  type CampusEvent,
  type EventRegistrationConfirmation,
} from "@/lib/api";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  display: "swap",
});

const enter =
  "motion-safe:animate-[event-rise_0.7s_cubic-bezier(0.22,1,0.36,1)_both]";

const button =
  "group inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold transition duration-300 motion-safe:hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C2410C] focus-visible:ring-offset-2";

const inputClass =
  "w-full rounded-xl border border-[#EADFD5] bg-[#FFFCF8] px-4 py-3 text-sm text-[#24201D] outline-none transition placeholder:text-[#A3978D] focus:border-[#F97316] focus:ring-2 focus:ring-orange-100 disabled:opacity-50";

const cardClass =
  "rounded-3xl border border-[#F0E4DA] bg-white/85 shadow-sm";

export default function EventDetailLoader({
  paramsPromise,
}: {
  paramsPromise: Promise<{ slug: string }>;
}) {
  const { slug } = use(paramsPromise);
  const searchParams = useSearchParams();

  const shouldAutoOpenRegister =
    searchParams.get("register") === "1";

  const [event, setEvent] = useState<CampusEvent | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const [showRegisterForm, setShowRegisterForm] =
    useState(shouldAutoOpenRegister);

  const [tickets, setTickets] = useState(1);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [collegeId, setCollegeId] = useState("");
  const [department, setDepartment] = useState("");
  const [yearOfStudy, setYearOfStudy] = useState("");
  const [specialRequests, setSpecialRequests] = useState("");

  const [registerBusy, setRegisterBusy] = useState(false);
  const [registerError, setRegisterError] = useState("");

  const [confirmation, setConfirmation] =
    useState<EventRegistrationConfirmation | null>(null);

  const registerPanelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;

    setLoading(true);
    setError("");

    fetchEventBySlugOrId(slug)
      .then((data) => {
        if (!active) return;

        setActiveImageIdx(0);
        setConfirmation(null);

        if (data.status !== "published") {
          setError("This event is currently unavailable.");
          setEvent(null);
        } else {
          setEvent(data);
        }
      })
      .catch((err) => {
        if (!active) return;

        setError(
          err instanceof Error ? err.message : "Event not found."
        );
        setEvent(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  useEffect(() => {
    if (!shouldAutoOpenRegister || !event) return;

    const frame = requestAnimationFrame(() => {
      setShowRegisterForm(true);
      registerPanelRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    });

    return () => cancelAnimationFrame(frame);
  }, [shouldAutoOpenRegister, event]);

  const galleryImages = useMemo(() => {
    if (!event?.images?.length) return [];
    return event.images.map(resolveImageUrl);
  }, [event]);

  useEffect(() => {
    if (!lightboxOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);

      if (e.key === "ArrowRight" && galleryImages.length > 1) {
        setActiveImageIdx(
          (prev) => (prev + 1) % galleryImages.length
        );
      }

      if (e.key === "ArrowLeft" && galleryImages.length > 1) {
        setActiveImageIdx((prev) =>
          prev === 0 ? galleryImages.length - 1 : prev - 1
        );
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lightboxOpen, galleryImages.length]);

  const isFull = event ? event.availableSpots <= 0 : false;

  const maxRegistrable = event
    ? Math.max(1, Math.min(10, event.availableSpots))
    : 1;

  const safeTickets = Math.min(tickets, maxRegistrable);

  const totalAmount = event
    ? event.price * safeTickets
    : 0;

  const formattedDate = event
    ? formatEventDate(event.eventDate)
    : "";

  const activeImage = galleryImages[activeImageIdx] || "";

  async function handleRegisterSubmit(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    if (!event || isFull) return;

    setRegisterError("");
    setRegisterBusy(true);

    try {
      const result = await createEventRegistration({
        eventId: event.id,
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        collegeId: collegeId.trim(),
        department: department.trim(),
        yearOfStudy: yearOfStudy.trim(),
        tickets: safeTickets,
        specialRequests: specialRequests.trim(),
      });

      setConfirmation(result);

      setEvent((prev) =>
        prev
          ? {
              ...prev,
              availableSpots: result.updatedAvailableSpots,
            }
          : prev
      );

      setShowRegisterForm(false);
    } catch (err) {
      setRegisterError(
        err instanceof Error
          ? err.message
          : "Could not complete your registration."
      );
    } finally {
      setRegisterBusy(false);
    }
  }

  function handleRegisterNowClick() {
    setConfirmation(null);
    setShowRegisterForm(true);

    requestAnimationFrame(() => {
      registerPanelRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    });
  }

  function changeImage(direction: number) {
    if (galleryImages.length <= 1) return;

    setActiveImageIdx((prev) => {
      if (direction === 1) {
        return (prev + 1) % galleryImages.length;
      }

      return prev === 0 ? galleryImages.length - 1 : prev - 1;
    });
  }

  if (loading) {
    return (
      <main className="min-h-screen overflow-hidden bg-[#FFFCF8] px-6 py-12 md:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="h-4 w-48 animate-pulse rounded-full bg-orange-100" />
          <div className="mt-10 h-16 w-2/3 animate-pulse rounded-2xl bg-orange-100" />
          <div className="mt-8 aspect-[16/7] animate-pulse rounded-[32px] bg-orange-100" />

          <div className="mt-8 grid gap-8 lg:grid-cols-3">
            <div className="h-80 animate-pulse rounded-3xl bg-orange-100 lg:col-span-2" />
            <div className="h-80 animate-pulse rounded-3xl bg-orange-100" />
          </div>
        </div>
      </main>
    );
  }

  if (error || !event) {
    return (
      <main className="relative flex min-h-[75vh] items-center justify-center overflow-hidden bg-[#FFFCF8] px-6 py-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-20 h-80 w-80 rounded-full bg-orange-100/50 blur-3xl"
        />

        <div className={`${cardClass} relative w-full max-w-xl p-10 text-center`}>
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-orange-50 text-3xl text-[#F97316]">
            !
          </div>

          <h1 className={`${display.className} mt-6 text-3xl font-bold tracking-tight text-[#24201D]`}>
            Event Not Found
          </h1>

          <p className="mt-3 text-sm leading-7 text-[#796B61]">
            {error ||
              "The event you're looking for may have been removed or unpublished."}
          </p>

          <Link
            href="/events"
            className={`${button} mt-7 bg-[#F97316] text-white shadow-lg shadow-orange-500/20 hover:bg-[#FB8A3C]`}
          >
            Browse All Events →
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#FFFCF8] text-[#24201D]">
      <style>{`
        @keyframes event-rise {
          from {
            opacity: 0;
            transform: translateY(18px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .event-scrollbar::-webkit-scrollbar {
          height: 5px;
        }

        .event-scrollbar::-webkit-scrollbar-thumb {
          background: #F97316;
          border-radius: 20px;
        }

        .event-scrollbar::-webkit-scrollbar-track {
          background: #F5EAE0;
          border-radius: 20px;
        }
      `}</style>

      {/* Hero Theme Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-0 -z-0 h-[500px] w-[500px] rounded-full bg-orange-100/40 blur-3xl"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 top-[700px] -z-0 h-[400px] w-[400px] rounded-full bg-[#FCEBDD]/60 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-6 py-9 md:px-12 md:py-12">

        {/* Breadcrumb */}
        <nav className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#8B7A6D]">
          <Link href="/" className="transition hover:text-[#F97316]">
            Home
          </Link>

          <span>/</span>

          <Link href="/events" className="transition hover:text-[#F97316]">
            Events
          </Link>

          <span>/</span>

          <span className="max-w-[180px] truncate text-[#C2410C]">
            {event.title}
          </span>
        </nav>

        {/* Event Heading */}
        <header className={`${enter} mt-9 flex flex-col justify-between gap-6 md:mt-12 md:flex-row md:items-end`}>
          <div className="max-w-4xl">

            <div className="mb-5 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-orange-100 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.15em] text-[#C2410C]">
                {event.category}
              </span>

              {event.featured && (
                <span className="rounded-full border border-orange-200 bg-white px-4 py-1.5 text-[11px] font-semibold text-[#9A5B2C]">
                  ★ Featured Event
                </span>
              )}

              <span
                className={`rounded-full px-4 py-1.5 text-[11px] font-semibold ${
                  isFull
                    ? "bg-red-50 text-red-600"
                    : "bg-emerald-50 text-emerald-700"
                }`}
              >
                {isFull
                  ? "Registrations Full"
                  : `${event.availableSpots} of ${event.totalSpots} spots open`}
              </span>
            </div>

            <h1 className={`${display.className} max-w-4xl text-4xl font-bold leading-[1.05] tracking-[-0.04em] sm:text-5xl md:text-6xl lg:text-7xl`}>
              {event.title}
              <span className="text-[#EA580C]">.</span>
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-8 text-[#786A60] md:text-lg">
              {event.shortDescription}
            </p>
          </div>

          <Link
            href="/events"
            className={`${button} shrink-0 border border-[#EBDCCF] bg-white text-[#4B4038] hover:border-[#F97316] hover:text-[#C2410C]`}
          >
            ← All Events
          </Link>
        </header>

        {/* Main Gallery */}
        <section className={`${enter} mt-9`} aria-label="Event gallery">
          <div className="group relative overflow-hidden rounded-[28px] border border-[#EDE1D7] bg-[#F4EAE0] shadow-sm md:rounded-[36px]">

            {activeImage ? (
              <div className="relative aspect-[16/9] max-h-[580px] w-full">
                <img
                  src={activeImage}
                  alt={`${event.title} — photo ${activeImageIdx + 1}`}
                  onClick={() => setLightboxOpen(true)}
                  className="h-full w-full cursor-zoom-in object-cover transition duration-700 group-hover:scale-[1.01]"
                />

                {galleryImages.length > 1 && (
                  <>
                    <button
                      type="button"
                      aria-label="Previous image"
                      onClick={() => changeImage(-1)}
                      className="absolute left-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-lg text-[#24201D] shadow-lg backdrop-blur transition hover:bg-[#F97316] hover:text-white md:left-6"
                    >
                      ←
                    </button>

                    <button
                      type="button"
                      aria-label="Next image"
                      onClick={() => changeImage(1)}
                      className="absolute right-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-lg text-[#24201D] shadow-lg backdrop-blur transition hover:bg-[#F97316] hover:text-white md:right-6"
                    >
                      →
                    </button>
                  </>
                )}

                <div className="absolute bottom-4 right-4 flex items-center gap-3 rounded-full bg-[#24201D]/75 px-4 py-2 text-xs font-semibold text-white backdrop-blur-md">
                  {activeImageIdx + 1} / {galleryImages.length}

                  <button
                    type="button"
                    onClick={() => setLightboxOpen(true)}
                    className="text-orange-300 transition hover:text-white"
                  >
                    Expand ↗
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex aspect-[16/9] max-h-[480px] w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#F8E9DB] to-[#F2D9C3] text-[#8D6044]">
                <span className="text-4xl">✦</span>

                <p className={`${display.className} text-xl font-semibold`}>
                  {event.venue}
                </p>
              </div>
            )}
          </div>

          {galleryImages.length > 1 && (
            <div className="event-scrollbar mt-4 flex gap-3 overflow-x-auto pb-3">
              {galleryImages.map((imgUrl, idx) => (
                <button
                  key={`${imgUrl}-${idx}`}
                  type="button"
                  aria-label={`View image ${idx + 1}`}
                  aria-pressed={idx === activeImageIdx}
                  onClick={() => setActiveImageIdx(idx)}
                  className={`relative h-20 w-32 shrink-0 overflow-hidden rounded-2xl border-2 transition md:h-24 md:w-40 ${
                    idx === activeImageIdx
                      ? "border-[#F97316] shadow-md shadow-orange-200"
                      : "border-[#EADFD5] opacity-65 hover:opacity-100"
                  }`}
                >
                  <img
                    src={imgUrl}
                    alt={`${event.title} thumbnail ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Main Layout */}
        <div className="mt-10 grid items-start gap-8 lg:grid-cols-3 lg:gap-10">

          {/* Left: Event Information */}
          <div className="space-y-8 lg:col-span-2">

            {/* Quick Facts */}
            <section className={`${enter} grid grid-cols-2 gap-3 sm:grid-cols-4`}>
              {[
                {
                  label: "VENUE",
                  value: event.venue,
                  symbol: "⌖",
                },
                {
                  label: "DATE",
                  value: formattedDate || "Date TBA",
                  symbol: "◷",
                },
                {
                  label: "TIMINGS",
                  value: event.eventTime || "Evening",
                  symbol: "◴",
                },
                {
                  label: event.dressCode ? "DRESS CODE" : "CAPACITY",
                  value: event.dressCode || `Max ${event.totalSpots} attendees`,
                  symbol: "✧",
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className={`${cardClass} min-w-0 p-4 transition duration-300 hover:-translate-y-1 hover:shadow-md sm:p-5`}
                >
                  <span className="text-xl text-[#F97316]">
                    {item.symbol}
                  </span>

                  <p className="mt-3 text-[10px] font-bold tracking-[0.16em] text-[#9A887A]">
                    {item.label}
                  </p>

                  <p className="mt-1 break-words text-sm font-semibold leading-6 text-[#302821]">
                    {item.value}
                  </p>
                </div>
              ))}
            </section>

            {/* About */}
            <section className={`${cardClass} p-6 sm:p-9`}>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C76B34]">
                THE EXPERIENCE
              </p>

              <h2 className={`${display.className} mt-3 text-3xl font-bold tracking-tight text-[#24201D] sm:text-4xl`}>
                About This Event
              </h2>

              <div className="mt-5 whitespace-pre-line text-[15px] leading-8 text-[#6B6058]">
                {event.description}
              </div>
            </section>

            {/* Highlights & Perks */}
            {(event.highlights.length > 0 ||
              event.perks.length > 0) && (
              <div className="grid gap-5 sm:grid-cols-2">

                {event.highlights.length > 0 && (
                  <section className={`${cardClass} p-6`}>
                    <span className="text-2xl text-[#F97316]">✦</span>

                    <h3 className={`${display.className} mt-3 text-xl font-bold text-[#24201D]`}>
                      Event Highlights
                    </h3>

                    <ul className="mt-5 space-y-4">
                      {event.highlights.map((item, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-3 text-sm leading-6 text-[#6B6058]"
                        >
                          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-orange-100 text-[11px] font-bold text-[#C2410C]">
                            ✓
                          </span>

                          {item}
                        </li>
                      ))}
                    </ul>
                  </section>
                )}

                {event.perks.length > 0 && (
                  <section className={`${cardClass} p-6`}>
                    <span className="text-2xl text-emerald-600">✧</span>

                    <h3 className={`${display.className} mt-3 text-xl font-bold text-[#24201D]`}>
                      What's Included
                    </h3>

                    <ul className="mt-5 space-y-4">
                      {event.perks.map((item, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-3 text-sm leading-6 text-[#6B6058]"
                        >
                          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-[11px] font-bold text-emerald-700">
                            ✓
                          </span>

                          {item}
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
              </div>
            )}

            {/* Schedule */}
            {event.schedule.length > 0 && (
              <section className={`${cardClass} p-6 sm:p-9`}>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C76B34]">
                  PLAN YOUR EXPERIENCE
                </p>

                <h2 className={`${display.className} mt-3 text-3xl font-bold text-[#24201D]`}>
                  Event Schedule
                </h2>

                <div className="relative mt-7 space-y-5">
                  <div className="absolute bottom-5 left-[15px] top-5 w-px bg-orange-200" />

                  {event.schedule.map((slot, idx) => (
                    <div
                      key={idx}
                      className="relative flex gap-4"
                    >
                      <div className="relative z-10 mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-orange-200 bg-orange-50 text-xs font-bold text-[#C2410C]">
                        {idx + 1}
                      </div>

                      <div className="min-w-0 flex-1 rounded-2xl border border-[#F0E4DA] bg-[#FFFCF8] p-5">
                        <span className="inline-flex rounded-full bg-orange-100 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#C2410C]">
                          {slot.time || `Slot ${idx + 1}`}
                        </span>

                        <h3 className={`${display.className} mt-3 text-lg font-bold text-[#302821]`}>
                          {slot.title}
                        </h3>

                        {slot.details && (
                          <p className="mt-2 text-sm leading-7 text-[#796B61]">
                            {slot.details}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Right: Registration Card */}
          <aside className="lg:col-span-1">
            <div
              ref={registerPanelRef}
              className="sticky top-24 rounded-[28px] border border-[#EBDDCF] bg-white p-6 shadow-xl shadow-orange-900/[0.04] sm:p-7"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#9A887A]">
                    YOUR PASS
                  </p>

                  <div className={`${display.className} mt-2 text-4xl font-bold tracking-tight text-[#24201D]`}>
                    {event.price === 0
                      ? "Free"
                      : `₹${event.price.toLocaleString("en-IN")}`}
                  </div>

                  <p className="mt-1 text-xs text-[#95877D]">
                    {event.price === 0 ? "No payment required" : "Per pass"}
                  </p>
                </div>

                <span
                  className={`rounded-full px-3 py-1.5 text-[10px] font-bold ${
                    isFull
                      ? "bg-red-50 text-red-600"
                      : "bg-emerald-50 text-emerald-700"
                  }`}
                >
                  {isFull ? "Sold Out" : `${event.availableSpots} LEFT`}
                </span>
              </div>

              <div className="my-6 border-t border-dashed border-[#EADFD5]" />

              {/* Confirmation */}
              {confirmation ? (
                <div className="space-y-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-100 text-xl font-bold text-emerald-700">
                    ✓
                  </div>

                  <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-700">
                    Registration Confirmed!
                  </p>

                  <h3 className={`${display.className} text-xl font-bold text-[#24201D]`}>
                    You're in, {confirmation.registration.fullName}!
                  </h3>

                  <div className="rounded-xl border border-emerald-200 bg-white p-3">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[#8A827A]">
                      Registration Reference
                    </p>

                    <p className="mt-1 break-all text-sm font-bold text-[#24201D]">
                      {confirmation.registration.registrationRef}
                    </p>
                  </div>

                  <p className="text-sm leading-6 text-[#52675A]">
                    Your registration for{" "}
                    {confirmation.registration.tickets} pass
                    {confirmation.registration.tickets === 1 ? "" : "es"}{" "}
                    {confirmation.registration.totalAmount === 0
                      ? "with free entry"
                      : `with a total payment of ₹${confirmation.registration.totalAmount.toLocaleString("en-IN")}`}{" "}
                    is confirmed.
                  </p>

                  <p className="break-all text-xs text-[#718276]">
                    Confirmation email: {confirmation.registration.email}
                  </p>

                  <div className="flex flex-col gap-2 pt-2">
                    {!isFull && (
                      <button
                        type="button"
                        onClick={() => {
                          setConfirmation(null);
                          setShowRegisterForm(true);
                        }}
                        className="rounded-full border border-emerald-200 bg-white px-4 py-3 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100"
                      >
                        Register Another Pass
                      </button>
                    )}

                    <Link
                      href="/events"
                      className="rounded-full bg-[#F97316] px-4 py-3 text-center text-xs font-bold text-white transition hover:bg-[#FB8A3C]"
                    >
                      Explore More Events →
                    </Link>
                  </div>
                </div>
              ) : (
                <>
                  {/* Ticket Stepper */}
                  {!isFull && (
                    <div className="rounded-2xl bg-[#FFFCF8] p-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-[#50443B]">
                          Number of Passes
                        </span>

                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            aria-label="Decrease tickets"
                            disabled={safeTickets <= 1}
                            onClick={() =>
                              setTickets((prev) => Math.max(1, prev - 1))
                            }
                            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E9D9CC] text-[#4B4038] transition hover:bg-orange-100 disabled:opacity-40"
                          >
                            −
                          </button>

                          <span className="w-5 text-center text-sm font-bold text-[#24201D]">
                            {safeTickets}
                          </span>

                          <button
                            type="button"
                            aria-label="Increase tickets"
                            disabled={safeTickets >= maxRegistrable}
                            onClick={() =>
                              setTickets((prev) =>
                                Math.min(maxRegistrable, prev + 1)
                              )
                            }
                            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E9D9CC] text-[#4B4038] transition hover:bg-orange-100 disabled:opacity-40"
                          >
                            +
                          </button>
                        </div>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-[#EADFD5] pt-3">
                        <span className="text-xs text-[#88786B]">
                          Total Amount
                        </span>

                        <span className={`${display.className} text-xl font-bold text-[#EA580C]`}>
                          {totalAmount === 0
                            ? "Free"
                            : `₹${totalAmount.toLocaleString("en-IN")}`}
                        </span>
                      </div>
                    </div>
                  )}

                  {!showRegisterForm ? (
                    <button
                      type="button"
                      disabled={isFull}
                      onClick={handleRegisterNowClick}
                      className="mt-6 flex min-h-14 w-full items-center justify-center gap-3 rounded-full bg-[#F97316] px-5 text-sm font-bold text-white shadow-lg shadow-orange-500/20 transition hover:-translate-y-0.5 hover:bg-[#FB8A3C] disabled:cursor-not-allowed disabled:bg-[#D6CCC4] disabled:shadow-none"
                    >
                      {isFull ? "Registrations Full" : "Register Now"}
                      {!isFull && <span>→</span>}
                    </button>
                  ) : (
                    <form
                      onSubmit={handleRegisterSubmit}
                      className="mt-6 space-y-3"
                    >
                      <div className="mb-4 flex items-center justify-between">
                        <h3 className={`${display.className} text-lg font-bold text-[#24201D]`}>
                          Attendee Details
                        </h3>

                        <button
                          type="button"
                          onClick={() => setShowRegisterForm(false)}
                          className="text-xs font-medium text-[#928276] transition hover:text-[#C2410C]"
                        >
                          Hide
                        </button>
                      </div>

                      {registerError && (
                        <div
                          role="alert"
                          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs leading-5 text-red-700"
                        >
                          {registerError}
                        </div>
                      )}

                      <input
                        type="text"
                        required
                        autoComplete="name"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Full Name *"
                        className={inputClass}
                      />

                      <input
                        type="email"
                        required
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Email Address *"
                        className={inputClass}
                      />

                      <input
                        type="tel"
                        required
                        autoComplete="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="Phone / WhatsApp Number *"
                        className={inputClass}
                      />

                      <input
                        type="text"
                        value={collegeId}
                        onChange={(e) => setCollegeId(e.target.value)}
                        placeholder="College ID / UID (Optional)"
                        className={inputClass}
                      />

                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={department}
                          onChange={(e) => setDepartment(e.target.value)}
                          placeholder="Stream"
                          className={inputClass}
                        />

                        <input
                          type="text"
                          value={yearOfStudy}
                          onChange={(e) => setYearOfStudy(e.target.value)}
                          placeholder="Study Year"
                          className={inputClass}
                        />
                      </div>

                      <textarea
                        rows={3}
                        value={specialRequests}
                        onChange={(e) =>
                          setSpecialRequests(e.target.value)
                        }
                        placeholder="Special requests, dietary notes, team name, etc."
                        className={`${inputClass} resize-y`}
                      />

                      <button
                        type="submit"
                        disabled={registerBusy || isFull}
                        className="flex min-h-12 w-full items-center justify-center rounded-full bg-[#F97316] px-4 py-3.5 text-sm font-bold text-white shadow-lg shadow-orange-500/20 transition hover:bg-[#FB8A3C] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {registerBusy
                          ? "Confirming..."
                          : totalAmount === 0
                            ? "Confirm Free Registration"
                            : `Confirm Registration · ₹${totalAmount.toLocaleString("en-IN")}`}
                      </button>
                    </form>
                  )}
                </>
              )}

              <div className="mt-6 border-t border-[#F0E4DA] pt-5">
                <p className="text-center text-[11px] leading-6 text-[#96877B]">
                  ✓ Instant pass confirmation
                  <br />
                  ✓ College ID verification at entry gate
                </p>
              </div>
            </div>
          </aside>
        </div>

        {/* Bottom CTA */}
        <section className="relative mt-16 overflow-hidden rounded-[30px] border border-[#F1DCCB] bg-gradient-to-br from-[#FCEBDD] via-[#FFF0E3] to-[#F8E2D0] px-6 py-12 text-center md:px-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full border-[30px] border-white/30"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full border-[30px] border-white/30"
          />

          <div className="relative">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#B65B27]">
              SOCIAL INSIGHT
            </p>

            <h2 className={`${display.className} mt-4 text-3xl font-bold tracking-tight text-[#24201D] md:text-5xl`}>
              Make Memories.
              <br />
              <span className="text-[#EA580C]">Experience More.</span>
            </h2>

            <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-[#78685D]">
              Discover more experiences, explore exciting events and make
              every campus moment memorable.
            </p>

            <Link
              href="/events"
              className={`${button} mt-7 bg-[#F97316] text-white shadow-lg shadow-orange-500/20 hover:bg-[#FB8A3C]`}
            >
              Discover More Events →
            </Link>
          </div>
        </section>

        {/* Footer */}
        <footer className="mt-12 border-t border-[#EADFD5] py-6">
          <p className="text-center text-[10px] font-semibold tracking-[0.2em] text-[#9A887A]">
            SOCIAL INSIGHT · CAMPUS LIFE · TRIPS · EXPERIENCES
          </p>
        </footer>
      </div>

      {/* Lightbox */}
      {lightboxOpen && activeImage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Event image preview"
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#17120F]/95 p-4 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[90vh] max-w-6xl items-center justify-center"
          >
            <img
              src={activeImage}
              alt={`${event.title} full view`}
              className="max-h-[85vh] max-w-full rounded-2xl object-contain shadow-2xl"
            />

            {galleryImages.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Previous image"
                  onClick={() => changeImage(-1)}
                  className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-lg text-[#24201D] transition hover:bg-[#F97316] hover:text-white"
                >
                  ←
                </button>

                <button
                  type="button"
                  aria-label="Next image"
                  onClick={() => changeImage(1)}
                  className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-lg text-[#24201D] transition hover:bg-[#F97316] hover:text-white"
                >
                  →
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              className="absolute right-3 top-3 rounded-full bg-white px-4 py-2 text-xs font-bold text-[#24201D] transition hover:bg-[#F97316] hover:text-white"
            >
              Close ✕
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
