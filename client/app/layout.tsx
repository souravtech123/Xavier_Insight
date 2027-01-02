import { Suspense } from "react";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Navbar from "@/Components/Navbar";
import AnalyticsTracker from "@/Components/AnalyticsTracker";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Xavier's Insight — Trips, Events & College Memories",
  description:
    "Discover exciting college trips, view itineraries & galleries, and book your next expedition with Xavier's Insight.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-neutral-950 text-neutral-100">
        <Suspense fallback={null}>
          <AnalyticsTracker />
        </Suspense>
        <Navbar />
        <main className="flex-1">{children}</main>
        <div className="w-full py-2.5 text-center text-[11px] font-medium text-[#7C6A5C] sm:py-3 sm:text-xs">
          xavier_insight 2026
        </div>
      </body>
    </html>
  );
}
