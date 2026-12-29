
import { Bricolage_Grotesque } from "next/font/google";
import TripForm from "@/components/TripForm";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  display: "swap",
});

export default function CreateTripPage() {
  return (
    <main className={`${display.className} relative isolate min-h-screen overflow-hidden bg-[#FFFCF8] text-[#24201D]`}>
      {/* Background decoration */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute -right-40 -top-40 h-[500px] w-[500px] rounded-full bg-orange-200/40 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 h-[400px] w-[400px] rounded-full bg-orange-100/50 blur-3xl" />
      </div>

      <div className="mx-auto w-full max-w-7xl px-6 py-12 md:px-12 md:py-16">
        {/* Page introduction */}
        <header className="mb-10">
          <p className="mb-5 flex items-center gap-3 text-sm font-bold tracking-tight text-[#C2410C]">
            <span className="h-3 w-6 rounded-full bg-[#F97316]" />
            Social Insight
          </p>

          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9A887A]">
            Trips Management / New Experience
          </p>

          <h1 className="mt-3 text-4xl font-bold leading-tight tracking-[-0.04em] sm:text-5xl md:text-6xl">
            Create Something
            <span className="block text-[#EA580C]">
              Extraordinary.
            </span>
          </h1>

          <p className="mt-5 max-w-2xl text-sm leading-7 text-[#6B6058] md:text-base">
            Bring your next adventure to life. Add destination details,
            memorable experiences, stunning photos, pricing and everything
            students need to plan their journey.
          </p>
        </header>

        {/* Trip creation form */}
        <TripForm mode="create" />

        {/* Footer */}
        <footer className="mt-10 border-t border-orange-200/70 py-6">
          <p className="text-center text-[11px] font-semibold tracking-[0.2em] text-[#9A887A]">
            SOCIAL INSIGHT · CAMPUS LIFE · TRIPS · EXPERIENCES
          </p>
        </footer>
      </div>
    </main>
  );
}
