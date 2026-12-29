
import Link from "next/link";
import { Bricolage_Grotesque } from "next/font/google";
import { formatDateRange, resolveImageUrl, type Trip } from "@/lib/api";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  display: "swap",
});

export default function TripCard({ trip }: { trip: Trip }) {
  const coverUrl = trip.images[0]
    ? resolveImageUrl(trip.images[0])
    : "";

  const isSoldOut = trip.availableSeats <= 0;
  const dateRange = formatDateRange(trip.startDate, trip.endDate);

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-[30px] border border-[#F1E5D9] bg-[#FFFCF8] transition-all duration-500 hover:-translate-y-2 hover:border-orange-200 hover:shadow-[0_24px_60px_-20px_rgba(194,65,12,0.18)]">

      {/* Cover Image */}
      <Link
        href={`/trips/${trip.slug}`}
        className="relative block aspect-[16/10] overflow-hidden bg-[#F5EDE4]"
      >
        {coverUrl ? (
          <img
            src={coverUrl}
            alt={trip.title}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-orange-100 to-[#F5EDE4] text-sm font-semibold uppercase tracking-widest text-orange-800">
            {trip.destination}
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-[#211912]/60 via-transparent to-black/10" />

        {/* Top Labels */}
        <div className="absolute left-5 top-5 flex flex-wrap gap-2">
          <span className="rounded-full bg-[#FFFCF8]/95 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.12em] text-[#8B4A27] backdrop-blur-md">
            {trip.category}
          </span>

          {trip.featured && (
            <span className="rounded-full bg-[#F97316] px-4 py-2 text-[10px] font-bold uppercase tracking-[0.12em] text-white shadow-lg">
              ★ Featured
            </span>
          )}
        </div>

        {/* Bottom Image Information */}
        <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-3">
          <div>
            <span className="mb-1 block text-[9px] font-bold uppercase tracking-[0.2em] text-white/70">
              Destination
            </span>
            <span className="text-lg font-bold text-white">
              {trip.destination}
            </span>
          </div>

          <span
            className={`rounded-full px-3 py-2 text-[10px] font-bold backdrop-blur-md ${
              isSoldOut
                ? "bg-red-500/90 text-white"
                : trip.availableSeats <= 10
                  ? "bg-orange-500/95 text-white"
                  : "bg-white/20 text-white"
            }`}
          >
            {isSoldOut ? "Sold Out" : `${trip.availableSeats} Seats Left`}
          </span>
        </div>
      </Link>

      {/* Card Content */}
      <div className="flex flex-1 flex-col p-6 sm:p-7">

        {/* Trip Meta */}
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#C2410C]">
          <span>{trip.duration}</span>
          {dateRange && (
            <>
              <span className="text-orange-200">/</span>
              <span className="font-medium tracking-normal text-[#958579]">
                {dateRange}
              </span>
            </>
          )}
        </div>

        {/* Title */}
        <Link href={`/trips/${trip.slug}`} className="mt-4 block">
          <h3 className={`${display.className} text-[25px] font-bold leading-[1.15] tracking-tight text-[#29221D] transition-colors duration-300 group-hover:text-[#EA580C]`}>
            {trip.title}
          </h3>
        </Link>

        {/* Description */}
        <p className="mt-3 line-clamp-2 text-[13px] leading-[1.9] text-[#83766C]">
          {trip.shortDescription}
        </p>

        {/* Price Section */}
        <div className="mt-auto pt-7">
          <div className="flex items-end justify-between gap-3 border-t border-[#F0E4D9] pt-5">

            <div>
              <span className="block text-[9px] font-bold uppercase tracking-[0.2em] text-[#A99B90]">
                Starting From
              </span>

              <div className={`${display.className} mt-1 text-[27px] font-bold tracking-tight text-[#29221D]`}>
                ₹{trip.price.toLocaleString("en-IN")}
                <span className="ml-1 text-[11px] font-medium text-[#968A80]">
                  / person
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex shrink-0 items-center gap-2">
              <Link
                href={`/trips/${trip.slug}`}
                aria-label={`View details for ${trip.title}`}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-[#EBD9C8] text-[#8B4A27] transition-all duration-300 hover:border-orange-400 hover:bg-orange-50"
              >
                ↗
              </Link>

              {isSoldOut ? (
                <span className="rounded-full bg-[#F0EAE3] px-5 py-3 text-[11px] font-bold text-[#A3988E]">
                  Sold Out
                </span>
              ) : (
                <Link
                  href={`/trips/${trip.slug}?book=1`}
                  className="rounded-full bg-[#F97316] px-5 py-3 text-[11px] font-bold text-white shadow-lg shadow-orange-500/20 transition-all duration-300 hover:-translate-y-1 hover:bg-[#EA580C] hover:shadow-orange-500/30"
                >
                  Book Now →
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
