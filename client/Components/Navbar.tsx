"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { clearStoredAuth, getStoredAuth, type AuthUser } from "@/lib/api";

const links = [
  { name: "Home", href: "/" },
  { name: "Updates", href: "/updates" },
  { name: "Trips", href: "/trips" },
  { name: "Events", href: "/events" },
  { name: "Internships", href: "/internships" },
  { name: "Promotions", href: "/promotions" },
];

function NavbarLinks() {
  const pathname = usePathname();

  return (
    <nav className="hidden items-center gap-1 lg:flex">
      {links.map((link) => {
        const active =
          link.href === "/"
            ? pathname === "/"
            : pathname.startsWith(link.href);

        return (
          <Link
            key={link.name}
            href={link.href}
            className={`rounded-full px-4 py-2 text-[13px] font-medium transition-all duration-200 ${
              active
                ? "bg-orange-50 text-orange-600"
                : "text-[#746B64] hover:bg-orange-50/70 hover:text-orange-600"
            }`}
          >
            {link.name}
          </Link>
        );
      })}
    </nav>
  );
}

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    const syncAuth = () => {
      const stored = getStoredAuth();
      setUser(stored?.user || null);
    };
    syncAuth();
    window.addEventListener("xi-auth-changed", syncAuth);
    window.addEventListener("storage", syncAuth);
    return () => {
      window.removeEventListener("xi-auth-changed", syncAuth);
      window.removeEventListener("storage", syncAuth);
    };
  }, []);

  function handleLogout() {
    clearStoredAuth();
    setUser(null);
    setMenuOpen(false);
  }

  return (
    <header className="sticky top-0 z-50 border-b border-[#EFE8E0] bg-[#FFFCF8]/95 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3.5 sm:px-8 lg:px-12">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-500 text-xs font-bold tracking-wide text-white">
            XI
          </span>

          <span className="text-[17px] font-bold tracking-tight text-[#29231F]">
            Xavier&apos;s <span className="text-orange-500">Insight</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <Suspense fallback={<div className="hidden lg:block" />}>
          <NavbarLinks />
        </Suspense>

        {/* Auth CTA (replaces Book a Trip) */}
        <div className="hidden items-center gap-2 lg:flex">
          {user ? (
            <>
              <Link
                href="/auth"
                className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-4 py-2 text-xs font-semibold text-[#C2410C]"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-orange-500 text-[10px] font-bold text-white">
                  {user.fullName.charAt(0).toUpperCase()}
                </span>
                {user.fullName.split(" ")[0]}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-full border border-orange-200 px-3.5 py-2 text-xs font-semibold text-[#746B64] transition hover:bg-orange-50 hover:text-orange-600"
              >
                Logout
              </button>
            </>
          ) : (
            <Link
              href="/auth"
              className="inline-flex items-center gap-2 rounded-full bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white transition-all duration-200 hover:bg-orange-600"
            >
              Sign In / Join
              <span>→</span>
            </Link>
          )}
        </div>

        {/* Mobile Toggle */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-orange-100 text-xl text-[#29231F] transition hover:bg-orange-50 lg:hidden"
        >
          {menuOpen ? "✕" : "☰"}
        </button>
      </div>

      {/* Mobile Navigation */}
      {menuOpen && (
        <div className="border-t border-orange-100 bg-[#FFFCF8] px-5 py-4 lg:hidden">
          <nav className="flex flex-col gap-1">
            {links.map((link) => {
              const pathname =
                typeof window !== "undefined" ? window.location.pathname : "";

              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);

              return (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className={`rounded-xl px-4 py-3 text-sm font-medium ${
                    active
                      ? "bg-orange-50 text-orange-600"
                      : "text-[#746B64] hover:bg-orange-50"
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}

            {user ? (
              <div className="mt-2 flex items-center justify-between gap-2 rounded-xl border border-orange-100 bg-orange-50/50 px-4 py-3">
                <Link
                  href="/auth"
                  onClick={() => setMenuOpen(false)}
                  className="text-sm font-semibold text-[#C2410C]"
                >
                  Hi, {user.fullName.split(" ")[0]}
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-[#746B64] ring-1 ring-orange-200"
                >
                  Logout
                </button>
              </div>
            ) : (
              <Link
                href="/auth"
                onClick={() => setMenuOpen(false)}
                className="mt-2 rounded-xl bg-orange-500 px-4 py-3 text-center text-sm font-semibold text-white transition hover:bg-orange-600"
              >
                Sign In / Join →
              </Link>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
