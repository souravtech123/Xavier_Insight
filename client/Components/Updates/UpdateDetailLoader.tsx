
"use client";

import { use, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Bricolage_Grotesque } from "next/font/google";
import {
  fetchUpdateBySlugOrId,
  formatEventDate,
  resolveImageUrl,
  trackUpdateView,
  type CollegeUpdate,
} from "@/lib/api";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  display: "swap",
});

const enter =
  "motion-safe:animate-[hero-rise_0.7s_cubic-bezier(0.22,1,0.36,1)_both]";

const button =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold transition duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C2410C] focus-visible:ring-offset-2";

export default function UpdateDetailLoader({
  paramsPromise,
}: {
  paramsPromise: Promise<{ slug: string }>;
}) {
  const { slug } = use(paramsPromise);

  const [notice, setNotice] = useState<CollegeUpdate | null>(null);
  const [views, setViews] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const viewedSlugRef = useRef<string>("");

  useEffect(() => {
    let active = true;

    setLoading(true);

    fetchUpdateBySlugOrId(slug)
      .then((data) => {
        if (!active) return;

        if (data.status !== "published") {
          setError("This notice is currently unavailable or unpublished.");
          setNotice(null);
        } else {
          setNotice(data);
          setViews(data.views);
          setError("");

          if (viewedSlugRef.current !== data.slug) {
            viewedSlugRef.current = data.slug;

            trackUpdateView(data.slug)
              .then((updatedViews) => {
                if (active) setViews(updatedViews);
              })
              .catch(() => {});
          }
        }
      })
      .catch((err) => {
        if (!active) return;

        setError(
          err instanceof Error ? err.message : "Notice not found."
        );
        setNotice(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  function handleShare() {
    if (typeof window === "undefined") return;

    navigator.clipboard
      ?.writeText(window.location.href)
      .then(() => {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      })
      .catch(() => {});
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#FFFCF8] px-6 py-12 md:px-12">
        <div className="mx-auto max-w-4xl animate-pulse">
          <div className="h-4 w-52 rounded-full bg-orange-100" />
          <div className="mt-8 h-10 w-3/4 rounded-xl bg-orange-100" />
          <div className="mt-6 aspect-[16/8] rounded-[2rem] bg-orange-100" />
          <div className="mt-8 h-96 rounded-[2rem] bg-orange-100" />
        </div>
      </main>
    );
  }

  if (error || !notice) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-[#FFFCF8] px-6 py-20">
        <div className="w-full max-w-xl rounded-[2rem] border border-orange-100 bg-white p-10 text-center shadow-xl shadow-orange-900/5">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-orange-100 text-3xl text-orange-600">
            !
          </div>

          <h1
            className={`${display.className} mt-6 text-3xl font-bold text-[#24201D]`}
          >
            Notice Not Found
          </h1>

          <p className="mt-3 text-sm leading-7 text-[#786B61]">
            {error ||
              "The notice you're looking for may have been removed or unpublished."}
          </p>

          <Link
            href="/updates"
            className={`${button} mt-7 bg-[#F97316] text-white hover:bg-[#EA580C]`}
          >
            ← Back to All Notices
          </Link>
        </div>
      </main>
    );
  }

  const coverUrl = notice.images[0]
    ? resolveImageUrl(notice.images[0])
    : "";

  const attachmentHref = notice.attachmentUrl
    ? resolveImageUrl(notice.attachmentUrl)
    : "";

  const priorityStyles = {
    urgent: "bg-red-50 text-red-700 border-red-200",
    important: "bg-amber-50 text-amber-800 border-amber-200",
    normal: "bg-sky-50 text-sky-700 border-sky-200",
  };

  const priorityStyle =
    priorityStyles[notice.priority as keyof typeof priorityStyles] ||
    priorityStyles.normal;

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
      `}</style>

      {/* Background Decoration */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 top-20 -z-0 h-[480px] w-[480px] rounded-full bg-orange-200/30 blur-3xl"
      />

      <article className="relative z-10 mx-auto max-w-4xl px-6 py-10 md:px-12 md:py-14">

        {/* Breadcrumb */}
        <Link
          href="/updates"
          className={`${enter} inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#A07860] transition hover:text-[#EA580C]`}
        >
          <span>←</span>
          Back to College Updates & Notices
        </Link>

        {/* Cover Banner */}
        {coverUrl && (
          <div className={`${enter} group relative mt-8 aspect-[16/8] w-full overflow-hidden rounded-[2rem] border border-orange-100 bg-[#F5EDE5] shadow-xl shadow-orange-900/5`}>
            <img
              src={coverUrl}
              alt={notice.title}
              className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.02]"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-[#24170F]/40 via-transparent to-transparent" />

            {notice.pinned && (
              <div className="absolute bottom-5 left-5 rounded-full border border-white/30 bg-black/40 px-4 py-2 text-xs font-bold text-white backdrop-blur-md">
                ★ Pinned Notice
              </div>
            )}
          </div>
        )}

        {/* Header */}
        <header className={`${enter} mt-9 [animation-delay:100ms]`}>
          {/* Category Badges */}
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className={`rounded-full border px-4 py-1.5 text-[10px] font-bold uppercase tracking-wider ${priorityStyle}`}
            >
              {notice.priority}
            </span>

            <span className="rounded-full border border-orange-100 bg-white px-4 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#9A6B4B]">
              {notice.category}
            </span>

            {notice.pinned && (
              <span className="rounded-full bg-[#F97316] px-4 py-1.5 text-[10px] font-bold uppercase tracking-wider text-white">
                ★ Pinned Notice
              </span>
            )}
          </div>

          {/* Title */}
          <h1
            className={`${display.className} mt-6 text-3xl font-bold leading-[1.12] tracking-tight text-[#24201D] sm:text-4xl md:text-5xl`}
          >
            {notice.title}
          </h1>

          {/* Summary */}
          <p className="mt-5 max-w-3xl text-base leading-8 text-[#786B61] md:text-lg">
            {notice.summary}
          </p>

          {/* Metadata */}
          <div className="mt-8 grid grid-cols-2 gap-6 rounded-[2rem] border border-orange-100 bg-white p-6 shadow-sm shadow-orange-900/[0.03] sm:grid-cols-2 md:grid-cols-4 md:p-7">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#A08E80]">
                Issued By
              </p>
              <p className="mt-2 text-sm font-bold leading-6 text-[#332923]">
                {notice.issuedBy}
              </p>
            </div>

            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#A08E80]">
                Audience
              </p>
              <p className="mt-2 text-sm font-bold leading-6 text-[#332923]">
                {notice.department}
              </p>
            </div>

            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#A08E80]">
                Notice Date
              </p>
              <p className="mt-2 text-sm font-bold leading-6 text-[#EA580C]">
                {formatEventDate(notice.noticeDate) || notice.noticeDate}
              </p>
            </div>

            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#A08E80]">
                Reads
              </p>
              <p className="mt-2 text-sm font-bold leading-6 text-emerald-700">
                {views.toLocaleString("en-IN")} views
              </p>
            </div>
          </div>
        </header>

        {/* Notice Body */}
        <section className={`${enter} mt-8 rounded-[2rem] border border-orange-100 bg-white p-7 shadow-sm shadow-orange-900/[0.03] sm:p-9 [animation-delay:200ms]`}>
          <div className="flex items-center gap-3">
            <span className="h-7 w-1 rounded-full bg-[#F97316]" />
            <h2 className={`${display.className} text-xl font-bold text-[#24201D]`}>
              Notice Details
            </h2>
          </div>

          <div className="mt-7 whitespace-pre-line text-sm leading-8 text-[#62584E] md:text-base">
            {notice.content}
          </div>

          {/* Expiry Information */}
          {notice.expiryDate && (
            <div className="mt-8 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 px-5 py-4">
              <span className="mt-0.5 text-lg text-amber-600">◷</span>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-amber-800">
                  Notice Validity
                </p>
                <p className="mt-1 text-sm font-semibold text-amber-900">
                  Valid until: {formatEventDate(notice.expiryDate)}
                </p>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="mt-9 flex flex-wrap items-center gap-3 border-t border-orange-100 pt-7">
            {attachmentHref && (
              <a
                href={attachmentHref}
                target="_blank"
                rel="noopener noreferrer"
                className={`${button} bg-[#F97316] text-white shadow-lg shadow-orange-500/20 hover:-translate-y-0.5 hover:bg-[#EA580C]`}
              >
                {notice.attachmentLabel || "Open Attached Circular"}
                <span aria-hidden="true">↗</span>
              </a>
            )}

            <button
              type="button"
              onClick={handleShare}
              className={`${button} border border-orange-200 bg-[#FFFCF8] text-[#9A4B20] hover:border-[#F97316] hover:bg-orange-50`}
            >
              {copied ? "✓ Link Copied!" : "Share Notice ↗"}
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className={`${button} border border-orange-200 bg-white text-[#786B61] hover:bg-orange-50 hover:text-[#EA580C]`}
            >
              Print Notice
            </button>
          </div>
        </section>

        {/* Extra Gallery Images */}
        {notice.images.length > 1 && (
          <section className={`${enter} mt-10 [animation-delay:300ms]`}>
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className={`${display.className} text-2xl font-bold text-[#24201D]`}>
                  Notice Gallery
                </h2>
                <p className="mt-2 text-sm text-[#96877C]">
                  Additional images and attachments
                </p>
              </div>

              <span className="rounded-full bg-orange-100 px-4 py-2 text-xs font-bold text-[#C2410C]">
                {notice.images.length - 1} Photos
              </span>
            </div>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              {notice.images.slice(1).map((img, idx) => (
                <div
                  key={`${img}-${idx}`}
                  className="group overflow-hidden rounded-[1.5rem] border border-orange-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-orange-900/5"
                >
                  <div className="aspect-[16/10] overflow-hidden bg-[#F5EDE5]">
                    <img
                      src={resolveImageUrl(img)}
                      alt={`${notice.title} attachment ${idx + 2}`}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  </div>

                  <div className="px-5 py-4">
                    <p className="text-xs font-semibold text-[#9A6B4B]">
                      Attachment {idx + 2}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Bottom Footer */}
        <div className="mt-14 border-t border-orange-200/70 py-7">
          <p className="text-center text-[10px] font-bold tracking-[0.2em] text-[#9B8B7E] md:text-xs">
            SOCIAL INSIGHT · CAMPUS LIFE · COLLEGE UPDATES
          </p>
        </div>
      </article>
    </main>
  );
}
