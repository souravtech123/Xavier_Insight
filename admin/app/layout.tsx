
import type { Metadata } from "next";
import { Bricolage_Grotesque, Geist_Mono } from "next/font/google";
import AdminShell from "@/components/AdminShell";
import "./globals.css";

const display = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Xavier's Insight — Admin Portal",
  description:
    "Create, edit, update, and manage trips, college events, sponsorships, bookings, and registrations.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#FFFCF8] font-[var(--font-bricolage)] text-[#24201D]">
        <AdminShell>{children}</AdminShell>
      </body>
    </html>
  );
}
