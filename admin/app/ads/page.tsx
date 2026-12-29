"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  deleteAd,
  fetchAds,
  fetchStats,
  resolveImageUrl,
  updateAd,
  type AdminStats,
  type SiteAd,
} from "@/lib/api";

export default function AdminAdsPage() {
  const [ads, setAds] = useState<SiteAd[]>([]);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [busyId, setBusyId] = useState<number | null>(null);

  const refreshData = useCallback(async () => {
    try {
      const [adsData, statsData] = await Promise.all([
        fetchAds({ adType: typeFilter }),
        fetchStats(),
      ]);
      setAds(adsData);
      setStats(statsData);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load ads.");
    } finally {
      setLoading(false);
    }
  }, [typeFilter]);

  useEffect(() => {
    let active = true;
    Promise.all([fetchAds({ adType: typeFilter }), fetchStats()])
      .then(([adsData, statsData]) => {
        if (!active) return;
        setAds(adsData);
        setStats(statsData);
        setError("");
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "Failed to load ads.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [typeFilter]);

  async function handleToggleStatus(ad: SiteAd) {
    setBusyId(ad.id);
    try {
      await updateAd(ad.id, {
        status: ad.status === "published" ? "draft" : "published",
      });
      await refreshData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update ad.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(id: number) {
    setBusyId(id);
    try {
      await deleteAd(id);
      await refreshData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete ad.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[#24201D]">
            Ads &amp; Festive Banners
          </h1>
          <p className="mt-1 text-sm text-[#75665B]">
            Publish your own Happy New Year / festive greetings and company ads on the homepage for revenue.
          </p>
        </div>

        <Link
          href="/ads/new"
          className="inline-flex items-center gap-2 rounded-full bg-[#F97316] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-orange-500/20 hover:bg-[#EA580C]"
        >
          + Publish New Ad
        </Link>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#75665B]">
            Total Ads
          </div>
          <div className="mt-2 text-3xl font-bold text-[#24201D]">
            {stats ? stats.totalAds : "—"}
          </div>
          <div className="mt-1 text-xs text-[#75665B]">
            {stats ? `${stats.publishedAds} live on site` : "Loading..."}
          </div>
        </div>

        <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#75665B]">
            Ad Revenue
          </div>
          <div className="mt-2 text-3xl font-bold text-emerald-600">
            {stats ? `₹${stats.totalAdRevenue.toLocaleString("en-IN")}` : "—"}
          </div>
          <div className="mt-1 text-xs text-[#75665B]">From company &amp; partner ads</div>
        </div>

        <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#75665B]">
            Total Ad Clicks
          </div>
          <div className="mt-2 text-3xl font-bold text-[#EA580C]">
            {stats ? stats.totalAdClicks.toLocaleString("en-IN") : "—"}
          </div>
          <div className="mt-1 text-xs text-[#75665B]">Tracked CTA clicks</div>
        </div>

        <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#75665B]">
            Filter Type
          </div>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="mt-2 w-full rounded-xl border border-orange-200 bg-[#FFFCF8] px-3 py-2 text-sm font-semibold text-[#24201D] outline-none focus:border-[#F97316]"
          >
            <option value="all">All Ad Types</option>
            <option value="festive">Festive Greetings</option>
            <option value="company">Company Ads</option>
            <option value="announcement">Announcements</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div key={n} className="h-32 animate-pulse rounded-2xl bg-orange-50" />
          ))}
        </div>
      ) : ads.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-orange-200 bg-white p-12 text-center">
          <h3 className="text-lg font-semibold text-[#24201D]">No ads published yet</h3>
          <p className="mt-2 text-sm text-[#75665B]">
            Create a Happy New Year banner or company ad to display on the homepage.
          </p>
          <Link
            href="/ads/new"
            className="mt-5 inline-flex rounded-full bg-[#F97316] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#EA580C]"
          >
            + Publish New Ad
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {ads.map((ad) => {
            const isBusy = busyId === ad.id;
            return (
              <div
                key={ad.id}
                className="flex flex-col justify-between gap-5 rounded-3xl border border-orange-100 bg-white p-5 shadow-sm sm:flex-row sm:items-center"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <div className="relative h-24 w-full shrink-0 overflow-hidden rounded-2xl bg-orange-50 sm:w-44">
                    {ad.imageUrl ? (
                      <img
                        src={resolveImageUrl(ad.imageUrl)}
                        alt={ad.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-xs font-semibold text-[#9A887A]">
                        {ad.advertiserName}
                      </div>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase ${
                          ad.status === "published"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {ad.status}
                      </span>
                      <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-[11px] font-semibold capitalize text-[#EA580C]">
                        {ad.adType}
                      </span>
                      <span className="text-xs font-semibold text-[#24201D]">
                        {ad.advertiserName}
                      </span>
                    </div>

                    <h2 className="text-lg font-bold text-[#24201D]">{ad.title}</h2>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#75665B]">
                      <span className="font-semibold text-emerald-600">
                        Revenue: ₹{ad.revenueAmount.toLocaleString("en-IN")}
                      </span>
                      <span>·</span>
                      <span>{ad.clicks} clicks</span>
                      <span>·</span>
                      <span>{ad.impressions} impressions</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleToggleStatus(ad)}
                    className="rounded-full border border-orange-200 px-3.5 py-2 text-xs font-semibold text-[#75665B] hover:bg-orange-50"
                  >
                    {ad.status === "published" ? "Unpublish" : "Publish"}
                  </button>
                  <Link
                    href={`/ads/${ad.id}/edit`}
                    className="rounded-full bg-[#24201D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#F97316]"
                  >
                    Edit
                  </Link>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleDelete(ad.id)}
                    className="rounded-full border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-100"
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
