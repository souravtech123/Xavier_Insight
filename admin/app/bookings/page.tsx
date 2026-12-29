
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  fetchBookings,
  updateBookingStatus,
  type Booking,
} from "@/lib/api";

const cardClass =
  "rounded-3xl border border-orange-100/80 bg-white shadow-[0_8px_30px_rgba(124,75,30,0.04)]";

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);

  const refreshBookings = useCallback(async () => {
    try {
      const data = await fetchBookings({ status: statusFilter });
      setBookings(data);
      setError("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load bookings."
      );
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    let active = true;

    fetchBookings({ status: statusFilter })
      .then((data) => {
        if (!active) return;
        setBookings(data);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Failed to load bookings."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [statusFilter]);

  async function handleStatusChange(
    bookingId: number,
    nextStatus: "confirmed" | "cancelled"
  ) {
    setBusyId(bookingId);

    try {
      await updateBookingStatus(bookingId, nextStatus);
      await refreshBookings();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update booking."
      );
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-8 text-stone-800">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-5">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-orange-600">
            <span className="h-1.5 w-1.5 rounded-full bg-orange-500" />
            Admin / Bookings
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-stone-900">
            Consumer Bookings
          </h1>

          <p className="mt-1.5 max-w-2xl text-sm leading-6 text-stone-500">
            Track and manage trip reservations submitted through the Book Now flow.
          </p>
        </div>

        {/* Status Filters */}
        <div className="flex items-center gap-1 rounded-xl border border-orange-100 bg-white p-1 shadow-sm">
          {["all", "confirmed", "cancelled"].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`rounded-lg px-4 py-2 text-xs font-semibold capitalize transition ${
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

      {/* Error */}
      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
          <span>{error}</span>

          <button
            type="button"
            onClick={refreshBookings}
            className="rounded-full bg-red-100 px-4 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-200"
          >
            Retry
          </button>
        </div>
      )}

      {/* Loading */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-40 animate-pulse rounded-3xl border border-orange-100 bg-white"
            />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        /* Empty State */
        <div className="rounded-3xl border border-dashed border-orange-200 bg-[#FFFCF8] p-12 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-100 text-2xl text-orange-600">
            ▤
          </div>

          <h3 className="mt-4 text-lg font-bold text-stone-900">
            No bookings found
          </h3>

          <p className="mt-2 text-sm text-stone-500">
            No consumer bookings are available for this filter yet.
          </p>
        </div>
      ) : (
        /* Booking List */
        <div className="space-y-4">
          {bookings.map((b) => {
            const isBusy = busyId === b.id;

            return (
              <div
                key={b.id}
                className={`${cardClass} flex flex-col justify-between gap-5 p-5 transition hover:border-orange-200 sm:flex-row sm:items-center`}
              >
                {/* Booking Information */}
                <div className="min-w-0 flex-1 space-y-3">
                  {/* Reference and Status */}
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-orange-50 px-3 py-1 font-mono text-xs font-bold text-orange-700">
                      {b.bookingRef}
                    </span>

                    <span
                      className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider ${
                        b.status === "confirmed"
                          ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                          : "bg-red-50 text-red-700 ring-1 ring-red-200"
                      }`}
                    >
                      {b.status}
                    </span>

                    <span className="text-xs text-stone-400">
                      {new Date(b.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  </div>

                  {/* Customer */}
                  <div>
                    <h2 className="text-lg font-bold text-stone-900">
                      {b.fullName}
                    </h2>

                    <p className="mt-0.5 text-sm text-stone-500">
                      {b.travelers} traveler
                      {b.travelers === 1 ? "" : "s"}
                    </p>
                  </div>

                  {/* Trip */}
                  <div className="rounded-xl border border-orange-100 bg-[#FFFCF8] px-4 py-3">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-stone-400">
                      Booked Trip
                    </p>

                    <p className="mt-1 text-sm font-bold text-orange-700">
                      {b.tripTitle || `Trip #${b.tripId}`}
                    </p>

                    {b.tripDestination && (
                      <p className="mt-0.5 text-xs text-stone-500">
                        {b.tripDestination}
                      </p>
                    )}
                  </div>

                  {/* Contact Details */}
                  <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-stone-500">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="text-orange-500">✉</span>
                      {b.email}
                    </span>

                    <span className="inline-flex items-center gap-1.5">
                      <span className="text-orange-500">☎</span>
                      {b.phone}
                    </span>

                    {b.collegeId && (
                      <span className="inline-flex items-center gap-1.5">
                        <span className="text-orange-500">▣</span>
                        College ID: {b.collegeId}
                      </span>
                    )}
                  </div>

                  {/* Special Requests */}
                  {b.specialRequests && (
                    <div className="rounded-xl border border-amber-100 bg-amber-50/60 px-4 py-3">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-amber-700">
                        Special Request
                      </p>

                      <p className="mt-1 text-xs italic leading-5 text-stone-600">
                        &ldquo;{b.specialRequests}&rdquo;
                      </p>
                    </div>
                  )}
                </div>

                {/* Amount and Actions */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-orange-100 pt-4 sm:min-w-48 sm:flex-col sm:items-end sm:justify-center sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
                  <div className="sm:text-right">
                    <p className="text-xs font-medium text-stone-400">
                      Total Amount
                    </p>

                    <p className="mt-1 text-2xl font-bold tracking-tight text-stone-900">
                      ₹{b.totalAmount.toLocaleString("en-IN")}
                    </p>
                  </div>

                  {b.status !== "cancelled" ? (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleStatusChange(b.id, "cancelled")}
                      className="rounded-full border border-red-200 bg-red-50 px-5 py-2.5 text-xs font-semibold text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isBusy ? "Updating..." : "Cancel Booking"}
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleStatusChange(b.id, "confirmed")}
                      className="rounded-full border border-emerald-200 bg-emerald-50 px-5 py-2.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isBusy ? "Updating..." : "Restore Booking"}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
