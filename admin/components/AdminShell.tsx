
"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CONSUMER_BASE_URL } from "@/lib/api";

const NAV_ITEMS = [
  { href: "/", label: "Trips" },
  { href: "/events", label: "Events" },
  { href: "/updates", label: "Updates" },
  { href: "/internships", label: "Internships" },
  { href: "/internship-applications", label: "Applications" },
  { href: "/ads", label: "Ads" },
  { href: "/customers", label: "Customers" },
  { href: "/settings", label: "Founders & Links" },
  { href: "/analytics", label: "Analytics" },
  { href: "/bookings", label: "Bookings" },
  { href: "/registrations", label: "Registrations" },
  { href: "/promotion-bookings", label: "Promo Requests" },
];

function AdminNavLinks() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Admin navigation"
      className="flex flex-wrap items-center gap-1.5"
    >
      {NAV_ITEMS.map((item) => {
        const isActive =
          item.href === "/"
            ? pathname === "/" || pathname.startsWith("/trips")
            : pathname === item.href ||
              pathname.startsWith(`${item.href}/`);

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            className={`rounded-full px-3.5 py-2 text-xs font-semibold transition sm:text-[13px] ${
              isActive
                ? "bg-[#F97316] text-white shadow-md shadow-orange-500/15"
                : "text-[#75665B] hover:bg-orange-50 hover:text-[#C2410C]"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

export default function AdminShell({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#FFFCF8] text-[#24201D]">
      {/* Background Decoration */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-0 overflow-hidden"
      >
        <div className="absolute -right-40 -top-48 h-[450px] w-[450px] rounded-full bg-orange-200/30 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 h-[400px] w-[400px] rounded-full bg-orange-100/40 blur-3xl" />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-orange-100/80 bg-[#FFFCF8]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-8">
          {/* Brand */}
          <div className="flex min-w-0 items-center gap-5">
            <Link
              href="/"
              className="flex shrink-0 items-center gap-3"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#F97316] text-sm font-bold text-white shadow-lg shadow-orange-500/20">
                XI
              </span>

              <div>
                <div className="text-sm font-bold tracking-tight text-[#24201D]">
                  Xavier&apos;s Insight
                </div>

                <div className="mt-0.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#EA580C]">
                  Admin Studio
                </div>
              </div>
            </Link>
          </div>

          {/* Navigation */}
          <div className="order-3 w-full lg:order-2 lg:w-auto">
            <Suspense
              fallback={
                <div className="flex flex-wrap items-center gap-2">
                  <span className="h-8 w-20 animate-pulse rounded-full bg-orange-100" />
                  <span className="h-8 w-20 animate-pulse rounded-full bg-orange-100" />
                  <span className="h-8 w-20 animate-pulse rounded-full bg-orange-100" />
                </div>
              }
            >
              <AdminNavLinks />
            </Suspense>
          </div>

          {/* Consumer Website */}
          <a
            href={CONSUMER_BASE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-2 rounded-full border border-orange-200 bg-white/80 px-4 py-2.5 text-xs font-semibold text-[#7C4A2D] shadow-sm transition hover:-translate-y-0.5 hover:border-orange-400 hover:bg-orange-50 hover:text-[#C2410C]"
          >
            View Consumer Site
            <span aria-hidden="true">↗</span>
          </a>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 mx-auto w-full max-w-7xl px-4 py-8 sm:px-8 md:py-10">
        {children}
      </main>

      {/* Footer */}
      <footer className="relative z-10 mx-auto max-w-7xl border-t border-orange-200/70 px-4 py-6 sm:px-8">
        <p className="text-center text-[10px] font-semibold tracking-[0.2em] text-[#9A887A]">
          XAVIER&apos;S INSIGHT · ADMIN STUDIO
        </p>
      </footer>
    </div>
  );
}
