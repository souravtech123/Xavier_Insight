"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bricolage_Grotesque } from "next/font/google";
import { fetchSiteSettings, type SiteSettings } from "@/lib/api";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  display: "swap",
});

const footerLinks = [
  { href: "/", label: "Home" },
  { href: "/updates", label: "Updates" },
  { href: "/trips", label: "Trips" },
  { href: "/events", label: "Events" },
  { href: "/internships", label: "Internships" },
  { href: "/promotions", label: "Promotions" },
  { href: "/auth", label: "Sign In" },
];

export default function Footer() {
  const pathname = usePathname();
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

  // Omit footer on auth page where a full footer is not needed
  if (pathname?.startsWith("/auth")) {
    return null;
  }

  return (
    <footer className="relative isolate mt-auto overflow-hidden border-t border-orange-200/70 bg-[#FFFCF8] text-[#24201D]">
      <div className="mx-auto max-w-7xl px-6 py-6 md:px-12 md:py-7">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
          {/* Brand + Tagline */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="relative h-4 w-4 overflow-hidden rounded-full bg-[#F97316]">
                <span className="absolute -bottom-1.5 left-0 h-3 w-4 rounded-full bg-[#FFFCF8]" />
              </span>

              <span className={`${display.className} text-base font-bold tracking-tight`}>
                Xavier&apos;s <span className="text-[#EA580C]">Insight</span>
              </span>
            </Link>

            <span className="hidden text-orange-300 sm:inline">·</span>
            <p className="text-xs text-[#7C6A5C]">
              Trips, campus events, internships &amp; official updates.
            </p>
          </div>

          {/* Compact Navigation */}
          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-[#6B6058]"
          >
            {footerLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="transition-colors duration-200 hover:text-[#EA580C]"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-orange-200/60 pt-4">
          <p className={`${display.className} text-xs font-semibold text-[#EA580C]`}>
            Explore. Connect. Experience.
          </p>

          <div className="flex flex-wrap items-center gap-2">
            {settings?.instagramUrl && (
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-pink-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-pink-700 hover:bg-pink-50"
              >
                Instagram ↗
              </a>
            )}
            {settings?.whatsappChannelUrl && (
              <a
                href={settings.whatsappChannelUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-emerald-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-50"
              >
                WhatsApp Channel ↗
              </a>
            )}
            {settings?.whatsappGroupUrl && (
              <a
                href={settings.whatsappGroupUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-800 hover:bg-emerald-100"
              >
                WhatsApp Group ↗
              </a>
            )}
            {settings?.contactEmail && (
              <a
                href={`mailto:${settings.contactEmail}`}
                className="ml-1 text-xs font-medium text-[#7C6A5C] hover:text-[#EA580C]"
              >
                {settings.contactEmail}
              </a>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
