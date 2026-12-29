"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bricolage_Grotesque } from "next/font/google";
import { fetchSiteSettings, type SiteSettings } from "@/lib/api";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  display: "swap",
});

const footerLinks = [
  { href: "/", label: "Home" },
  { href: "/updates", label: "College Updates" },
  { href: "/trips", label: "Explore Trips" },
  { href: "/events", label: "Explore Events" },
  { href: "/internships", label: "Internships & Jobs" },
  { href: "/promotions", label: "Paid Promotions" },
];

export default function Footer() {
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

  return (
    <footer className="relative isolate mt-auto overflow-hidden border-t border-orange-200/70 bg-[#FFFCF8] text-[#24201D]">
      {/* Decorative Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-48 -z-10 h-[400px] w-[400px] rounded-full border border-orange-300/30"
      >
        <div className="absolute inset-[15%] rounded-full border border-orange-300/40" />
        <div className="absolute inset-[30%] rounded-full border border-orange-400/30" />
      </div>

      <div className="mx-auto max-w-7xl px-6 py-14 md:px-12 md:py-16">
        <div className="flex flex-col justify-between gap-12 lg:flex-row lg:items-start">
          {/* Brand + Community */}
          <div className="max-w-sm">
            <Link href="/" className="inline-flex items-center gap-3">
              <span className="relative h-5 w-5 overflow-hidden rounded-full bg-[#F97316]">
                <span className="absolute -bottom-2 left-0 h-4 w-5 rounded-full bg-[#FFFCF8]" />
              </span>

              <span className={`${display.className} text-xl font-bold tracking-tight`}>
                Xavier&apos;s <span className="text-[#EA580C]">Insight</span>
              </span>
            </Link>

            <p className="mt-4 max-w-xs text-sm leading-7 text-[#7C6A5C]">
              More Than Just College Memories. Discover curated trips, campus
              events, internships, and official college updates.
            </p>

            {/* Social Links */}
            <div className="mt-5 flex flex-wrap gap-2">
              {settings?.instagramUrl && (
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-pink-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-pink-700 hover:bg-pink-50"
                >
                  Instagram ↗
                </a>
              )}
              {settings?.whatsappChannelUrl && (
                <a
                  href={settings.whatsappChannelUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-emerald-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-50"
                >
                  WhatsApp Channel ↗
                </a>
              )}
              {settings?.whatsappGroupUrl && (
                <a
                  href={settings.whatsappGroupUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                >
                  WhatsApp Group ↗
                </a>
              )}
            </div>
          </div>

          {/* Navigation */}
          <div className="grid grid-cols-2 gap-x-12 gap-y-8 sm:grid-cols-3 lg:gap-x-16">
            <div>
              <h3 className="mb-5 text-xs font-bold uppercase tracking-[0.2em] text-[#EA580C]">
                Explore
              </h3>

              <div className="flex flex-col gap-4 text-sm font-medium text-[#6B6058]">
                {footerLinks.slice(0, 3).map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="transition-colors duration-200 hover:text-[#EA580C]"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>

            <div>
              <h3 className="mb-5 text-xs font-bold uppercase tracking-[0.2em] text-[#EA580C]">
                Careers &amp; Events
              </h3>

              <div className="flex flex-col gap-4 text-sm font-medium text-[#6B6058]">
                {footerLinks.slice(3, 5).map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="transition-colors duration-200 hover:text-[#EA580C]"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>

            <div>
              <h3 className="mb-5 text-xs font-bold uppercase tracking-[0.2em] text-[#EA580C]">
                Account &amp; Ads
              </h3>

              <div className="flex flex-col gap-4 text-sm font-medium text-[#6B6058]">
                {footerLinks.slice(5).map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="transition-colors duration-200 hover:text-[#EA580C]"
                  >
                    {link.label}
                  </Link>
                ))}
                <Link
                  href="/auth"
                  className="transition-colors duration-200 hover:text-[#EA580C]"
                >
                  Sign In / Register
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col justify-between gap-4 border-t border-orange-200/70 pt-7 sm:flex-row sm:items-center">
          <p className={`${display.className} text-sm font-semibold text-[#EA580C]`}>
            Explore. Connect. Experience.
          </p>
          {settings?.contactEmail && (
            <a
              href={`mailto:${settings.contactEmail}`}
              className="text-xs font-medium text-[#7C6A5C] hover:text-[#EA580C]"
            >
              {settings.contactEmail}
            </a>
          )}
        </div>
      </div>
    </footer>
  );
}
