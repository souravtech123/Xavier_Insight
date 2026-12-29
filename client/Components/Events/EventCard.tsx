
import Link from "next/link";
import { Bricolage_Grotesque } from "next/font/google";
import {
  formatEventDate,
  resolveImageUrl,
  type CampusEvent,
} from "@/lib/api";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  display: "swap",
});

export default function EventCard({
  event,
}: {
  event: CampusEvent;
}) {
  const coverUrl = event.images[0]
    ? resolveImageUrl(event.images[0])
    : "";

  const isFull = event.availableSpots <= 0;
  const formattedDate = formatEventDate(event.eventDate);

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-[30px] border border-[#F1E5D9] bg-[#FFFCF8] transition-all duration-500 hover:-translate-y-2 hover:border-orange-200 hover:shadow-[0_24px_60px_-20px_rgba(194,65,12,0.18)]">

      {/* Cover Image */}
      <Link
        href={`/events/${event.slug}`}
        className="relative block aspect-[16/10] overflow-hidden bg-[#F5EDE4]"
      >
        {coverUrl ? (
          <img
            src={coverUrl}
            alt={event.title}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-orange-100 to-[#F5EDE4] text-sm font-semibold uppercase tracking-widest text-orange-800">
            {event.venue}
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-[#211912]/65 via-transparent to-black/10" />

        {/* Top Badges */}
        <div className="absolute left-5 top-5 flex flex-wrap gap-2">
          <span className="rounded-full border border-white/30 bg-[#FFFCF8]/95 px-3.5 py-2 text-[10px] font-bold uppercase tracking-[0.12em] text-[#8B4A27] backdrop-blur-md">
            {event.category}
          </span>

          {event.featured && (
            <span className="rounded-full bg-[#F97316] px-3.5 py-2 text-[10px] font-bold uppercase tracking-[0.12em] text-white shadow-lg">
              ★ Featured
            </span>
          )}
        </div>

        {/* Venue and Availability */}
        <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <span className="mb-1 block text-[9px] font-bold uppercase tracking-[0.2em] text-white/65">
              Event Venue
            </span>
            <span className="block truncate text-sm font-semibold text-white">
              {event.venue}
            </span>
          </div>

          <span
            className={`shrink-0 rounded-full px-3 py-2 text-[10px] font-bold backdrop-blur-md ${
              isFull
                ? "bg-red-500/90 text-white"
                : event.availableSpots <= 20
                  ? "bg-orange-500/95 text-white"
                  : "bg-white/20 text-white"
            }`}
          >
            {isFull
              ? "Registrations Full"
              : `${event.availableSpots} Spots Left`}
          </span>
        </div>
      </Link>

      {/* Card Content */}
      <div className="flex flex-1 flex-col p-6 sm:p-7">

        {/* Date and Time */}
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#C2410C]">
          <span>{formattedDate || "Date TBA"}</span>

          {event.eventTime && (
            <>
              <span className="text-orange-200">/</span>
              <span className="font-medium tracking-normal text-[#958579]">
                {event.eventTime}
              </span>
            </>
          )}
        </div>

        {/* Event Title */}
        <Link
          href={`/events/${event.slug}`}
          className="mt-4 block"
        >
          <h3
            className={`${display.className} text-[25px] font-bold leading-[1.15] tracking-tight text-[#29221D] transition-colors duration-300 group-hover:text-[#EA580C]`}
          >
            {event.title}
          </h3>
        </Link>

        {/* Description */}
        <p className="mt-3 line-clamp-2 text-[13px] leading-[1.9] text-[#83766C]">
          {event.shortDescription}
        </p>

        {/* Price and Actions */}
        <div className="mt-auto pt-7">
          <div className="flex flex-wrap items-end justify-between gap-3 border-t border-[#F0E4D9] pt-5">

            {/* Entry Pass */}
            <div>
              <span className="block text-[9px] font-bold uppercase tracking-[0.2em] text-[#A99B90]">
                Entry Pass
              </span>

              <div className={`${display.className} mt-1 text-[27px] font-bold tracking-tight text-[#29221D]`}>
                {event.price === 0 ? (
                  <span className="text-[#C2410C]">
                    Free Entry
                  </span>
                ) : (
                  <>
                    ₹{event.price.toLocaleString("en-IN")}
                    <span className="ml-1 text-[11px] font-medium text-[#968A80]">
                      / pass
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="flex shrink-0 items-center gap-2">
              <Link
                href={`/events/${event.slug}`}
                aria-label={`View details for ${event.title}`}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-[#EBD9C8] text-[#8B4A27] transition-all duration-300 hover:border-orange-400 hover:bg-orange-50"
              >
                ↗
              </Link>

              {isFull ? (
                <span className="rounded-full bg-[#F0EAE3] px-5 py-3 text-[11px] font-bold text-[#A3988E]">
                  Full
                </span>
              ) : (
                <Link
                  href={`/events/${event.slug}?register=1`}
                  className="rounded-full bg-[#F97316] px-5 py-3 text-[11px] font-bold text-white shadow-lg shadow-orange-500/20 transition-all duration-300 hover:-translate-y-1 hover:bg-[#EA580C] hover:shadow-orange-500/30"
                >
                  Register Now →
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
