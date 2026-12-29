
import Link from "next/link";
import { Bricolage_Grotesque } from "next/font/google";
import {
  formatEventDate,
  resolveImageUrl,
  type CollegeUpdate,
} from "@/lib/api";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  display: "swap",
});

function priorityBadge(priority: CollegeUpdate["priority"]) {
  if (priority === "urgent") {
    return {
      label: "Urgent",
      classes: "bg-red-500 text-white",
    };
  }

  if (priority === "important") {
    return {
      label: "Important",
      classes: "bg-amber-100 text-amber-800",
    };
  }

  return {
    label: "Notice",
    classes: "bg-sky-100 text-sky-800",
  };
}

export default function UpdateCard({
  update,
}: {
  update: CollegeUpdate;
}) {
  const coverUrl = update.images[0]
    ? resolveImageUrl(update.images[0])
    : "";

  const formattedDate = formatEventDate(update.noticeDate);
  const badge = priorityBadge(update.priority);

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-[30px] border border-[#F1E5D9] bg-[#FFFCF8] transition-all duration-500 hover:-translate-y-2 hover:border-orange-200 hover:shadow-[0_24px_60px_-20px_rgba(194,65,12,0.18)]">

      {/* Cover Image */}
      <Link
        href={`/updates/${update.slug}`}
        className="relative block aspect-[16/9] overflow-hidden bg-[#F5EDE4]"
      >
        {coverUrl ? (
          <img
            src={coverUrl}
            alt={update.title}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-orange-50 to-[#F5EDE4] px-6 text-center">
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-[0.2em] text-[#C2410C]">
                St. Xavier's College
              </span>
              <span className="mt-2 block text-sm font-semibold text-[#8B4A27]">
                {update.category}
              </span>
            </div>
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-[#211912]/65 via-transparent to-black/10" />

        {/* Top Badges */}
        <div className="absolute left-5 top-5 flex flex-wrap gap-2">
          <span
            className={`rounded-full px-3.5 py-2 text-[10px] font-bold uppercase tracking-[0.12em] ${badge.classes}`}
          >
            {badge.label}
          </span>

          <span className="rounded-full border border-white/30 bg-[#FFFCF8]/95 px-3.5 py-2 text-[10px] font-bold uppercase tracking-[0.12em] text-[#8B4A27] backdrop-blur-md">
            {update.category}
          </span>

          {update.pinned && (
            <span className="rounded-full bg-[#F97316] px-3.5 py-2 text-[10px] font-bold uppercase tracking-[0.12em] text-white shadow-lg">
              ★ Pinned
            </span>
          )}
        </div>

        {/* Issuer and Views */}
        <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <span className="mb-1 block text-[9px] font-bold uppercase tracking-[0.2em] text-white/65">
              Issued By
            </span>
            <span className="block truncate text-sm font-semibold text-white">
              {update.issuedBy}
            </span>
          </div>

          <span className="shrink-0 rounded-full bg-white/20 px-3 py-2 text-[10px] font-bold text-white backdrop-blur-md">
            {update.views.toLocaleString("en-IN")} Reads
          </span>
        </div>
      </Link>

      {/* Content */}
      <div className="flex flex-1 flex-col p-6 sm:p-7">

        {/* Date and Department */}
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#C2410C]">
          <span>{formattedDate || update.noticeDate}</span>

          <span className="text-orange-200">/</span>

          <span className="font-medium tracking-normal text-[#958579]">
            {update.department}
          </span>
        </div>

        {/* Title */}
        <Link
          href={`/updates/${update.slug}`}
          className="mt-4 block"
        >
          <h3
            className={`${display.className} text-[25px] font-bold leading-[1.2] tracking-tight text-[#29221D] transition-colors duration-300 group-hover:text-[#EA580C]`}
          >
            {update.title}
          </h3>
        </Link>

        {/* Summary */}
        <p className="mt-3 line-clamp-2 text-[13px] leading-[1.9] text-[#83766C]">
          {update.summary}
        </p>

        {/* Footer */}
        <div className="mt-auto pt-7">
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#F0E4D9] pt-5">

            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-orange-50 text-[#C2410C]">
                {update.attachmentUrl ? "↗" : "✦"}
              </span>

              <span className="max-w-[145px] text-[10px] font-semibold leading-relaxed text-[#958579]">
                {update.attachmentUrl
                  ? "Circular PDF / Link Attached"
                  : "Official College Notice"}
              </span>
            </div>

            <Link
              href={`/updates/${update.slug}`}
              className="rounded-full bg-[#F97316] px-5 py-3 text-[11px] font-bold text-white shadow-lg shadow-orange-500/20 transition-all duration-300 hover:-translate-y-1 hover:bg-[#EA580C] hover:shadow-orange-500/30"
            >
              Read Notice →
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}