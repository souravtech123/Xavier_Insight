import Link from "next/link";
import { Bricolage_Grotesque } from "next/font/google";
import { resolveImageUrl, type Internship } from "@/lib/api";

const display = Bricolage_Grotesque({ subsets: ["latin"], display: "swap" });

export default function InternshipCard({
  internship,
}: {
  internship: Internship;
}) {
  const coverUrl = internship.images[0]
    ? resolveImageUrl(internship.images[0])
    : "";
  const isClosed = internship.availableOpenings <= 0;

  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-orange-200/80 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-[#F97316] hover:shadow-xl hover:shadow-orange-500/10">
      <Link
        href={`/internships/${internship.slug}`}
        className="relative block aspect-[16/10] w-full overflow-hidden bg-orange-50"
      >
        {coverUrl ? (
          <img
            src={coverUrl}
            alt={internship.title}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-orange-100 to-amber-50 text-xs font-semibold uppercase tracking-widest text-[#7C4A2D]">
            {internship.companyName}
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />

        <div className="absolute left-4 top-4 flex flex-wrap gap-2">
          <span className="rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#EA580C]">
            {internship.opportunityType}
          </span>
          <span className="rounded-full bg-black/65 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
            {internship.workMode}
          </span>
        </div>

        <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between gap-2 text-xs font-medium text-white">
          <span className="truncate font-semibold">{internship.companyName}</span>
          <span
            className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold backdrop-blur-sm ${
              isClosed
                ? "bg-red-600/85 text-white"
                : "bg-emerald-600/85 text-white"
            }`}
          >
            {isClosed
              ? "Positions Filled"
              : `${internship.availableOpenings} openings`}
          </span>
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-6 text-[#24201D]">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#EA580C]">
          <span>{internship.location}</span>
          <span className="text-orange-300">·</span>
          <span className="text-[#75665B]">{internship.duration}</span>
        </div>

        <Link href={`/internships/${internship.slug}`} className="mt-2 block">
          <h3
            className={`${display.className} text-xl font-bold leading-snug text-[#24201D] transition group-hover:text-[#EA580C]`}
          >
            {internship.title}
          </h3>
        </Link>

        <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-[#6B6058]">
          {internship.shortDescription}
        </p>

        <div className="mt-auto pt-6">
          <div className="flex items-end justify-between border-t border-orange-100 pt-4">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#9A887A]">
                Stipend / Pay
              </div>
              <div className="text-base font-bold text-[#24201D]">
                {internship.stipend}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Link
                href={`/internships/${internship.slug}`}
                className="rounded-full border border-orange-200 px-4 py-2 text-xs font-semibold text-[#75665B] transition hover:border-[#F97316] hover:text-[#EA580C]"
              >
                Details
              </Link>
              {isClosed ? (
                <span className="cursor-not-allowed rounded-full bg-stone-200 px-4 py-2 text-xs font-semibold text-stone-500">
                  Closed
                </span>
              ) : (
                <Link
                  href={`/internships/${internship.slug}?apply=1`}
                  className="rounded-full bg-[#F97316] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#EA580C]"
                >
                  Apply Now
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
