"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Bricolage_Grotesque } from "next/font/google";
import {
  fetchSiteSettings,
  resolveImageUrl,
  type SiteSettings,
} from "@/lib/api";

const display = Bricolage_Grotesque({ subsets: ["latin"], display: "swap" });

const enter =
  "motion-safe:animate-[hero-rise_0.8s_cubic-bezier(0.22,1,0.36,1)_both]";

const button =
  "group inline-flex min-h-14 items-center justify-center gap-3 rounded-full px-8 text-sm font-semibold transition duration-300 motion-safe:hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C2410C] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFFCF8]";

const arrow = "transition-transform duration-300 group-hover:translate-x-1";

export default function Hero() {
  const [settings, setSettings] = useState<SiteSettings | null>(null);

  useEffect(() => {
    let active = true;
    fetchSiteSettings()
      .then((data) => {
        if (active) setSettings(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const founderImg = settings?.founderImage
    ? resolveImageUrl(settings.founderImage)
    : "";
  const coFounderImg = settings?.coFounderImage
    ? resolveImageUrl(settings.coFounderImage)
    : "";

  return (
    <section
      aria-labelledby="hero-heading"
      className="relative isolate flex min-h-[650px] w-full flex-col overflow-hidden bg-[#FFFCF8] text-[#24201D] md:min-h-[750px]"
    >
      <style>{`@keyframes hero-rise{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:none}}`}</style>

      {/* Background */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <Image
          src="/images/hero.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-[0.14]"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#FFFCF8] via-[#FFFCF8]/90 to-[#FFFCF8]/50" />
        <div className="absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-orange-200/50 blur-3xl" />

        <div className="absolute -bottom-40 -right-40 h-[420px] w-[420px] rounded-full border border-orange-300/30 md:-bottom-72 md:-right-56 md:h-[860px] md:w-[860px]">
          <div className="absolute inset-[12%] rounded-full border border-orange-300/50" />
          <div className="absolute inset-[25%] rounded-full border border-orange-400/50" />
          <div className="absolute inset-[38%] rounded-full bg-gradient-to-br from-orange-400/50 to-orange-100/20" />
        </div>
      </div>

      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-6 md:px-12">
        <div className="grid flex-1 items-center gap-10 py-14 md:py-20 lg:grid-cols-12">
          {/* Left Hero Copy */}
          <div className="lg:col-span-7">
            <p
              className={`${display.className} ${enter} mb-7 flex items-center gap-3 text-lg font-bold tracking-tight`}
            >
              <span aria-hidden="true" className="relative h-4 w-8 overflow-hidden">
                <span className="absolute left-0 top-0 h-8 w-8 rounded-full bg-[#F97316]" />
              </span>
              Xavier&apos;s Insight
            </p>

            <h1
              id="hero-heading"
              className={`${display.className} ${enter} text-[clamp(3rem,9vw,6.25rem)] font-bold leading-[0.95] tracking-[-0.04em] [animation-delay:100ms]`}
            >
              <span className="block">Beyond</span>
              <span className="block">Ordinary</span>
              <span className="block text-[#EA580C]">Experiences.</span>
            </h1>

            <p
              className={`${enter} mt-7 max-w-xl text-base leading-8 text-[#6B6058] [animation-delay:200ms] md:text-lg`}
            >
              Discover exciting trips, explore memorable events, apply for
              internships, and stay ahead with St. Xavier&apos;s College updates.
            </p>

            <div
              className={`${enter} mt-9 flex flex-col gap-4 [animation-delay:300ms] sm:flex-row`}
            >
              <Link
                href="/internships"
                className={`${button} bg-[#F97316] text-white shadow-lg shadow-orange-500/25 hover:bg-[#EA580C]`}
              >
                Explore Internships
                <span aria-hidden="true" className={arrow}>
                  →
                </span>
              </Link>
              <Link
                href="/events"
                className={`${button} border border-orange-300 bg-white/70 hover:border-[#F97316] hover:bg-orange-50`}
              >
                Discover Events
                <span aria-hidden="true" className={arrow}>
                  ↗
                </span>
              </Link>
            </div>

            {/* Social & Community Quick Links */}
            {(settings?.instagramUrl ||
              settings?.whatsappChannelUrl ||
              settings?.whatsappGroupUrl) && (
              <div className="mt-8 flex flex-wrap items-center gap-2.5">
                {settings.instagramUrl && (
                  <a
                    href={settings.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-pink-200 bg-white/85 px-4 py-2 text-xs font-semibold text-pink-700 shadow-sm transition hover:bg-pink-50"
                  >
                    Instagram ↗
                  </a>
                )}
                {settings.whatsappChannelUrl && (
                  <a
                    href={settings.whatsappChannelUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/85 px-4 py-2 text-xs font-semibold text-emerald-700 shadow-sm transition hover:bg-emerald-50"
                  >
                    WhatsApp Channel ↗
                  </a>
                )}
                {settings.whatsappGroupUrl && (
                  <a
                    href={settings.whatsappGroupUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50/80 px-4 py-2 text-xs font-semibold text-emerald-800 shadow-sm transition hover:bg-emerald-100"
                  >
                    Join WhatsApp Group ↗
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Right: Founders Showcase Card */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-orange-200/80 bg-white/85 p-5 shadow-xl shadow-orange-500/10 backdrop-blur-md">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#EA580C]">
                  Meet the Founders
                </span>
                <span className="h-2 w-2 rounded-full bg-[#F97316]" />
              </div>

              <div className="mt-4 overflow-hidden rounded-2xl border border-orange-100 bg-orange-50">
                {founderImg ? (
                  <img
                    src={founderImg}
                    alt={settings?.founderName || "Founder"}
                    className="aspect-[4/3] w-full object-cover"
                  />
                ) : (
                  <div className="flex aspect-[4/3] w-full items-center justify-center text-xs font-semibold text-[#9A887A]">
                    Xavier&apos;s Insight Founders
                  </div>
                )}
              </div>

              <div className="mt-4">
                <h2 className={`${display.className} text-xl font-bold text-[#24201D]`}>
                  {settings?.founderName || "Xavier's Insight Founders"}
                </h2>
                <p className="text-xs font-semibold text-[#EA580C]">
                  {settings?.founderTitle || "Founders & Campus Community Leads"}
                </p>
                {settings?.founderBio && (
                  <p className="mt-2 text-xs leading-relaxed text-[#6B6058]">
                    {settings.founderBio}
                  </p>
                )}
              </div>

              {settings?.coFounderName && (
                <div className="mt-4 flex items-center gap-3 border-t border-orange-100 pt-4">
                  {coFounderImg && (
                    <img
                      src={coFounderImg}
                      alt={settings.coFounderName}
                      className="h-11 w-11 rounded-full border border-orange-200 object-cover"
                    />
                  )}
                  <div>
                    <div className="text-sm font-bold text-[#24201D]">
                      {settings.coFounderName}
                    </div>
                    {settings.coFounderTitle && (
                      <div className="text-[11px] font-medium text-[#75665B]">
                        {settings.coFounderTitle}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <p className="border-t border-orange-200/70 py-6 text-[11px] font-semibold tracking-[0.2em] text-[#7C6A5C] md:text-xs">
          CAMPUS LIFE · TRIPS · INTERNSHIPS · EXPERIENCES
        </p>
      </div>
    </section>
  );
}
