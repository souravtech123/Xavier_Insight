"use client";

import { usePathname } from "next/navigation";

export default function Footer() {
  const pathname = usePathname();

  if (pathname?.startsWith("/auth")) {
    return null;
  }

  return (
    <footer className="mt-auto w-full border-t border-orange-200/70 bg-[#FFFCF8] px-4 py-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] text-center text-[11px] font-medium text-[#7C6A5C] sm:px-6 sm:py-3 sm:text-xs">
      Social Insight 2026
    </footer>
  );
}
