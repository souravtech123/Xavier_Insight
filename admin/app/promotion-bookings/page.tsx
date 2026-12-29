"use client";

import { useCallback, useEffect, useState } from "react";
import {
  deletePromotionBooking,
  fetchPromotionBookings,
  resolveImageUrl,
  updatePromotionBookingStatus,
  type PromotionBooking,
} from "@/lib/api";

export default function AdminPromotionBookingsPage() {
  const [bookings, setBookings] = useState<PromotionBooking[]>([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);
  const [notesDraft, setNotesDraft] = useState<Record<number, string>>({});
  const [amountDraft, setAmountDraft] = useState<Record<number, string>>({});

  const syncDrafts = (list: PromotionBooking[]) => {
    const notes: Record<number, string> = {};
    const amounts: Record<number, string> = {};
    for (const item of list) {
      notes[item.id] = item.adminNotes || "";
      amounts[item.id] = String(item.totalAmount || 0);
    }
    setNotesDraft(notes);
    setAmountDraft(amounts);
  };

  const refreshBookings = useCallback(async () => {
    try {
      const data = await fetchPromotionBookings({ status: statusFilter });
      setBookings(data);
      syncDrafts(data);
      setError("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load promotion requests."
      );
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    let active = true;

    fetchPromotionBookings({ status: statusFilter })
      .then((data) => {
        if (!active) return;
        setBookings(data);
        syncDrafts(data);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load promotion requests."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [statusFilter]);

  async function handleUpdate(
    bookingId: number,
    nextStatus?: PromotionBooking["status"]
  ) {
    setBusyId(bookingId);
    try {
      const parsedAmt = Number(amountDraft[bookingId]);
      await updatePromotionBookingStatus(bookingId, {
        ...(nextStatus ? { status: nextStatus } : {}),
        adminNotes: notesDraft[bookingId] ?? "",
        totalAmount: Number.isFinite(parsedAmt) && parsedAmt >= 0 ? parsedAmt : 0,
      });
      await refreshBookings();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to update promotion request."
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(bookingId: number) {
    setBusyId(bookingId);
    try {
      await deletePromotionBooking(bookingId);
      await refreshBookings();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to delete promotion request."
      );
    } finally {
      setBusyId(null);
    }
  }

  const statusStyles: Record<string, string> = {
    confirmed: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
    contacted: "bg-sky-50 text-sky-700 ring-1 ring-sky-200",
    pending: "bg-amber-50 text-amber-700 ring-1 ring-amber-200",
    cancelled: "bg-red-50 text-red-700 ring-1 ring-red-200",
  };

  const tabs = ["all", "pending", "contacted", "confirmed", "cancelled"];

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-5">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-stone-900">
            Promotion Requests &amp; Business Leads
          </h1>

          <p className="mt-1 max-w-2xl text-sm leading-6 text-stone-500">
            Read incoming promotion requests from businesses &amp; creators, contact them directly via Phone, Email, or WhatsApp, and confirm their booking.
          </p>
        </div>

        {/* Status Filters */}
        <div className="flex flex-wrap items-center gap-1 rounded-full border border-orange-100 bg-white p-1.5 shadow-sm">
          {tabs.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`rounded-full px-4 py-2 text-xs font-semibold capitalize transition ${
                statusFilter === tab
                  ? "bg-orange-500 text-white shadow-sm"
                  : "text-stone-500 hover:bg-orange-50 hover:text-orange-700"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
          <span>{error}</span>
          <button
            type="button"
            onClick={refreshBookings}
            className="rounded-full bg-red-100 px-4 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-200"
          >
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-44 animate-pulse rounded-3xl border border-orange-100 bg-white"
            />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-orange-200 bg-white px-6 py-16 text-center shadow-sm">
          <h3 className="text-base font-bold text-stone-800">
            No promotion requests found
          </h3>
          <p className="mt-1 text-sm text-stone-500">
            Requests submitted from the Book Promotion form will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => {
            const digits = b.phone.replace(/\D/g, "");
            const waNumber = digits.length === 10 ? `91${digits}` : digits;

            return (
              <div
                key={b.id}
                className="rounded-3xl border border-orange-100/80 bg-white p-5 shadow-[0_8px_30px_rgba(124,75,30,0.04)] sm:p-6"
              >
                <div className="flex flex-col justify-between gap-6 xl:flex-row">
                  {/* Left: Request Details */}
                  <div className="flex min-w-0 flex-1 items-start gap-4">
                    {b.creativeUrl ? (
                      <img
                        src={resolveImageUrl(b.creativeUrl)}
                        alt={b.brandName}
                        className="h-16 w-16 shrink-0 rounded-2xl border border-orange-100 bg-[#FFFCF8] object-contain p-1.5"
                      />
                    ) : (
                      <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-orange-100 bg-orange-50 text-lg font-bold text-orange-600">
                        {b.brandName.slice(0, 2).toUpperCase()}
                      </div>
                    )}

                    <div className="min-w-0 flex-1 space-y-2.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full border border-orange-100 bg-orange-50 px-3 py-1 font-mono text-xs font-semibold text-orange-700">
                          {b.bookingRef}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider ${
                            statusStyles[b.status] || "bg-stone-100 text-stone-600"
                          }`}
                        >
                          {b.status}
                        </span>
                        <span className="rounded-full bg-orange-500/10 px-3 py-1 text-xs font-semibold text-orange-700">
                          {b.promotionType || b.promotionTitle}
                        </span>
                        <span className="text-xs text-stone-400">
                          {new Date(b.createdAt).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </span>
                      </div>

                      <div className="text-lg font-bold text-stone-900">
                        {b.brandName}
                        {b.category && (
                          <span className="ml-2 text-xs font-medium text-stone-500">
                            · {b.category}
                          </span>
                        )}
                      </div>

                      {b.promotionDescription && (
                        <div className="rounded-2xl border border-orange-100 bg-[#FFFCF8] p-3.5 text-sm leading-relaxed text-stone-700">
                          <span className="font-semibold text-stone-900">
                            Campaign Brief:{" "}
                          </span>
                          {b.promotionDescription}
                        </div>
                      )}

                      <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-stone-600">
                        <span>
                          <span className="font-semibold text-stone-800">
                            Contact:
                          </span>{" "}
                          {b.contactName}
                        </span>
                        <span>{b.email}</span>
                        <span>{b.phone}</span>
                        {b.budget && (
                          <span className="font-semibold text-emerald-700">
                            Budget: {b.budget}
                          </span>
                        )}
                        {b.preferredDate && (
                          <span>Preferred Date: {b.preferredDate}</span>
                        )}
                        {b.campaignUrl && (
                          <a
                            href={
                              b.campaignUrl.startsWith("http")
                                ? b.campaignUrl
                                : `https://${b.campaignUrl}`
                            }
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-semibold text-orange-600 hover:underline"
                          >
                            Website / Handle ↗
                          </a>
                        )}
                      </div>

                      {b.adCopy && (
                        <p className="text-xs text-stone-600">
                          <span className="font-semibold text-stone-800">
                            Ad Copy:
                          </span>{" "}
                          &ldquo;{b.adCopy}&rdquo;
                        </p>
                      )}

                      {b.specialRequests && (
                        <p className="text-xs italic text-stone-500">
                          Special Notes: &ldquo;{b.specialRequests}&rdquo;
                        </p>
                      )}

                      {/* Direct Contact Business Actions */}
                      <div className="flex flex-wrap gap-2 pt-1">
                        <a
                          href={`tel:${b.phone}`}
                          className="rounded-full border border-orange-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-stone-700 hover:border-orange-400 hover:text-orange-700"
                        >
                          Call {b.contactName.split(" ")[0]}
                        </a>
                        <a
                          href={`mailto:${b.email}?subject=${encodeURIComponent(
                            `Xavier's Insight Promotion Request (${b.bookingRef})`
                          )}`}
                          className="rounded-full border border-orange-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-stone-700 hover:border-orange-400 hover:text-orange-700"
                        >
                          Email Business
                        </a>
                        {waNumber && (
                          <a
                            href={`https://wa.me/${waNumber}?text=${encodeURIComponent(
                              `Hi ${b.contactName}, regarding your promotion request (${b.bookingRef}) for ${b.brandName} on Xavier's Insight.`
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                          >
                            WhatsApp ↗
                          </a>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right: Admin Quote, Notes & Status */}
                  <div className="flex w-full flex-col gap-3 border-t border-orange-100 pt-4 xl:w-80 xl:shrink-0 xl:border-l xl:border-t-0 xl:pl-5 xl:pt-0">
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-stone-500">
                          Agreed Amount (₹)
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={amountDraft[b.id] ?? "0"}
                          onChange={(e) =>
                            setAmountDraft((prev) => ({
                              ...prev,
                              [b.id]: e.target.value,
                            }))
                          }
                          className="w-full rounded-xl border border-orange-200 bg-[#FFFCF8] px-3 py-2 text-sm font-bold text-stone-900 outline-none focus:border-orange-500"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-stone-500">
                          Status
                        </label>
                        <select
                          disabled={busyId === b.id}
                          value={b.status}
                          onChange={(e) =>
                            handleUpdate(
                              b.id,
                              e.target.value as PromotionBooking["status"]
                            )
                          }
                          className="w-full rounded-xl border border-orange-200 bg-[#FFFCF8] px-3 py-2 text-xs font-semibold text-stone-900 outline-none focus:border-orange-500"
                        >
                          <option value="pending">Pending</option>
                          <option value="contacted">Contacted</option>
                          <option value="confirmed">Confirmed / Booked</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-stone-500">
                        Admin Contact / Follow-up Notes
                      </label>
                      <textarea
                        rows={2}
                        value={notesDraft[b.id] ?? ""}
                        onChange={(e) =>
                          setNotesDraft((prev) => ({
                            ...prev,
                            [b.id]: e.target.value,
                          }))
                        }
                        placeholder="Add call notes, agreed deliverables, or go-live date..."
                        className="w-full rounded-xl border border-orange-200 bg-[#FFFCF8] px-3 py-2 text-xs text-stone-800 outline-none focus:border-orange-500"
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={busyId === b.id}
                        onClick={() => handleUpdate(b.id)}
                        className="flex-1 rounded-full bg-orange-500 px-4 py-2 text-xs font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
                      >
                        {busyId === b.id ? "Saving..." : "Save Notes & Quote"}
                      </button>

                      <button
                        type="button"
                        disabled={busyId === b.id}
                        onClick={() => handleDelete(b.id)}
                        className="rounded-full border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-600 hover:bg-red-100 disabled:opacity-50"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
