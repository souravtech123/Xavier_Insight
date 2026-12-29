"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bricolage_Grotesque } from "next/font/google";
import {
  fetchPublishedAds,
  resolveImageUrl,
  trackAdClick,
  type SiteAd,
} from "@/lib/api";

const display = Bricolage_Grotesque({ subsets: ["latin"], display: "swap" });

export default function FeaturedAds() {
  const [ads, setAds] = useState<SiteAd[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchPublishedAds()
      .then((data) => {
        if (active) setAds(data);
      })
      .catch(() => {
        if (active) setAds([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading || ads.length === 0) return null;

  return (
    <section className="border-t border-orange-100 bg-[#FFFCF8] px-6 py-14 text-[#24201D] md:px-12">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="h-px w-8 bg-[#F97316]" />
            <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#EA580C]">
              Festive Wishes &amp; Featured Partners
            </span>
          </div>
          <span className="text-xs font-medium text-[#7C6A5C]">
            Sponsored &amp; Official Announcements
          </span>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {ads.map((ad) => {
            const imgSrc = ad.imageUrl ? resolveImageUrl(ad.imageUrl) : "";
            const isExternal =
              ad.targetUrl.startsWith("http://") ||
              ad.targetUrl.startsWith("https://");

            return (
              <div
                key={ad.id}
                className="group relative flex flex-col overflow-hidden rounded-3xl border border-orange-200/80 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-[#F97316] hover:shadow-xl hover:shadow-orange-500/10"
              >
                {imgSrc && (
                  <div className="relative aspect-[16/7] w-full overflow-hidden bg-orange-50">
                    <img
                      src={imgSrc}
                      alt={ad.title}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute left-4 top-4 flex items-center gap-2">
                      <span
                        className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider ${
                          ad.adType === "festive"
                            ? "bg-amber-400 text-[#24201D]"
                            : "bg-[#24201D]/85 text-white"
                        }`}
                      >
                        {ad.adType === "festive" ? "Festive Greeting" : "Sponsored"}
                      </span>
                      <span className="rounded-full bg-white/90 px-3 py-1 text-[10px] font-semibold text-[#7C4A2D]">
                        {ad.advertiserName}
                      </span>
                    </div>
                  </div>
                )}

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <h3
                      className={`${display.className} text-xl font-bold leading-snug text-[#24201D]`}
                    >
                      {ad.title}
                    </h3>
                    {ad.subtitle && (
                      <p className="mt-2 text-sm leading-relaxed text-[#6B6058]">
                        {ad.subtitle}
                      </p>
                    )}
                  </div>

                  {ad.targetUrl && (
                    <div className="mt-5">
                      {isExternal ? (
                        <a
                          href={ad.targetUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => trackAdClick(ad.id)}
                          className="inline-flex items-center gap-2 rounded-full bg-[#F97316] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#EA580C]"
                        >
                          {ad.ctaLabel || "Learn More"} ↗
                        </a>
                      ) : (
                        <Link
                          href={ad.targetUrl}
                          onClick={() => trackAdClick(ad.id)}
                          className="inline-flex items-center gap-2 rounded-full bg-[#F97316] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#EA580C]"
                        >
                          {ad.ctaLabel || "Learn More"} →
                        </Link>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
