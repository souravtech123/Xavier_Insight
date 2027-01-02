"use client";

import { usePathname } from "next/navigation";

export default function Footer() {
  const pathname = usePathname();

  if (pathname?.startsWith("/auth")) {
    return null;
  }

  return (
    <footer className="mt-auto border-t border-orange-200/70 bg-[#FFFCF8] py-3 text-center text-xs font-medium text-[#7C6A5C]">
      Social Insight 2026
    </footer>
  );
}
