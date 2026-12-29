"use client";

import Link from "next/link";
import { Bricolage_Grotesque } from "next/font/google";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  display: "swap",
});

const CHANNELS = [
  {
    title: "Instagram Reels & Stories",
    desc: "Native student-crafted Reels and story link spotlights reaching thousands of campus followers.",
  },
  {
    title: "WhatsApp Channel & Broadcasts",
    desc: "Direct campaign drops inside verified student channels and weekly campus digests.",
  },
  {
    title: "Campus Banners & On-Ground",
    desc: "Homepage portal banners, QR flyer drives, and live stall activations during college fests.",
  },
];

export default function FeaturedPromotions() {
  return (
    <section className="relative isolate overflow-hidden border-t border-orange-100 bg-[#FFFCF8] px-6 py-20 text-[#24201D] md:px-12 md:py-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute -right-40 top-0 h-[420px] w-[420px] rounded-full bg-orange-200/30 blur-3xl" />
      </div>

      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col justify-between gap-8 sm:flex-row sm:items-end">
          <div>
            <div className="flex items-center gap-3">
              <span className="h-px w-8 bg-[#F97316]" />
              <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#EA580C]">
                Promote Your Business
              </span>
            </div>

            <h2
              className={`${display.className} mt-5 max-w-3xl text-4xl font-bold leading-[1.05] tracking-[-0.04em] sm:text-5xl md:text-6xl`}
            >
              Your Brand.
              <span className="block text-[#EA580C]">Their Attention.</span>
            </h2>

            <p className="mt-5 max-w-xl text-base leading-8 text-[#6B6058]">
              Have a product, cafe, app, or event to promote? Tell us what
              promotion you want by filling out a quick form — our team will
              reach out and launch it for you.
            </p>
          </div>

          <Link
            href="/promotions"
            className="group inline-flex min-h-12 shrink-0 items-center justify-center gap-3 rounded-full bg-[#F97316] px-7 text-sm font-semibold text-white shadow-lg shadow-orange-500/20 transition duration-300 hover:bg-[#EA580C]"
          >
            Book a Promotion
            <span className="transition-transform duration-300 group-hover:translate-x-1">
              →
            </span>
          </Link>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {CHANNELS.map((ch) => (
            <div
              key={ch.title}
              className="rounded-3xl border border-orange-200/80 bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:border-[#F97316]"
            >
              <h3 className={`${display.className} text-xl font-bold text-[#24201D]`}>
                {ch.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#6B6058]">
                {ch.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
