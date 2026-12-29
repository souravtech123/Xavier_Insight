"use client";

import { useEffect, useState } from "react";
import {
  fetchSiteSettings,
  resolveImageUrl,
  updateSiteSettings,
  uploadImageFile,
  type SiteSettings,
} from "@/lib/api";

export default function AdminSiteSettingsPage() {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingFounder, setUploadingFounder] = useState(false);
  const [uploadingCoFounder, setUploadingCoFounder] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    let active = true;
    fetchSiteSettings()
      .then((data) => {
        if (active) {
          setSettings(data);
          setError("");
        }
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "Failed to load settings.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleImageUpload(
    e: React.ChangeEvent<HTMLInputElement>,
    field: "founderImage" | "coFounderImage"
  ) {
    const file = e.target.files?.[0];
    if (!file || !settings) return;
    if (field === "founderImage") setUploadingFounder(true);
    else setUploadingCoFounder(true);

    try {
      const url = await uploadImageFile(file);
      setSettings({ ...settings, [field]: url });
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Image upload failed.");
    } finally {
      setUploadingFounder(false);
      setUploadingCoFounder(false);
      e.target.value = "";
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    setError("");
    setSuccessMsg("");
    try {
      const updated = await updateSiteSettings(settings);
      setSettings(updated);
      setSuccessMsg("Founders & Social Links saved! Live on the Hero & Footer now.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save settings.");
    } finally {
      setSaving(false);
    }
  }

  if (loading || !settings) {
    return <div className="h-96 animate-pulse rounded-3xl bg-orange-50" />;
  }

  return (
    <form onSubmit={handleSave} className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[#24201D]">
            Founders &amp; Community Links
          </h1>
          <p className="mt-1 text-sm text-[#75665B]">
            Upload Founder image(s) for the Hero page and manage Instagram, WhatsApp Channel, and WhatsApp Group links.
          </p>
        </div>

        <button
          type="submit"
          disabled={saving || uploadingFounder || uploadingCoFounder}
          className="rounded-full bg-[#F97316] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-orange-500/20 hover:bg-[#EA580C] disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save Settings"}
        </button>
      </div>

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
          {error}
        </div>
      )}
      {successMsg && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm text-emerald-700">
          {successMsg}
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Founder Card */}
        <section className="space-y-5 rounded-3xl border border-orange-100 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-[#24201D]">Hero Page — Founder Profile</h2>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="h-28 w-28 shrink-0 overflow-hidden rounded-3xl border border-orange-200 bg-orange-50">
              {settings.founderImage ? (
                <img
                  src={resolveImageUrl(settings.founderImage)}
                  alt={settings.founderName}
                  className="h-full w-full object-cover"
                />
              ) : null}
            </div>

            <div className="flex-1 space-y-2">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-orange-50 px-4 py-2 text-xs font-semibold text-[#EA580C] ring-1 ring-orange-200 hover:bg-orange-100">
                {uploadingFounder ? "Uploading..." : "Upload Founder Photo"}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageUpload(e, "founderImage")}
                  className="hidden"
                />
              </label>
              <input
                type="text"
                value={settings.founderImage}
                onChange={(e) =>
                  setSettings({ ...settings, founderImage: e.target.value })
                }
                placeholder="Or paste Founder image URL"
                className="w-full rounded-xl border border-orange-200 bg-[#FFFCF8] px-3 py-2 text-xs text-[#24201D] outline-none focus:border-[#F97316]"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#75665B]">
                Founder Name
              </label>
              <input
                type="text"
                value={settings.founderName}
                onChange={(e) =>
                  setSettings({ ...settings, founderName: e.target.value })
                }
                className="w-full rounded-xl border border-orange-200 bg-[#FFFCF8] px-3.5 py-2.5 text-sm text-[#24201D] outline-none focus:border-[#F97316]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#75665B]">
                Role / Title
              </label>
              <input
                type="text"
                value={settings.founderTitle}
                onChange={(e) =>
                  setSettings({ ...settings, founderTitle: e.target.value })
                }
                className="w-full rounded-xl border border-orange-200 bg-[#FFFCF8] px-3.5 py-2.5 text-sm text-[#24201D] outline-none focus:border-[#F97316]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#75665B]">
              Founder Bio / Vision
            </label>
            <textarea
              rows={3}
              value={settings.founderBio}
              onChange={(e) =>
                setSettings({ ...settings, founderBio: e.target.value })
              }
              className="w-full rounded-xl border border-orange-200 bg-[#FFFCF8] px-3.5 py-2.5 text-sm text-[#24201D] outline-none focus:border-[#F97316]"
            />
          </div>

          <div className="border-t border-orange-100 pt-4">
            <h3 className="text-sm font-bold text-[#24201D]">
              Optional Co-Founder
            </h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                value={settings.coFounderName}
                onChange={(e) =>
                  setSettings({ ...settings, coFounderName: e.target.value })
                }
                placeholder="Co-Founder Name"
                className="rounded-xl border border-orange-200 bg-[#FFFCF8] px-3.5 py-2 text-sm text-[#24201D] outline-none focus:border-[#F97316]"
              />
              <input
                type="text"
                value={settings.coFounderTitle}
                onChange={(e) =>
                  setSettings({ ...settings, coFounderTitle: e.target.value })
                }
                placeholder="Co-Founder Title"
                className="rounded-xl border border-orange-200 bg-[#FFFCF8] px-3.5 py-2 text-sm text-[#24201D] outline-none focus:border-[#F97316]"
              />
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-orange-50 px-4 py-2 text-xs font-semibold text-[#EA580C] ring-1 ring-orange-200 hover:bg-orange-100">
                {uploadingCoFounder ? "Uploading..." : "Upload Co-Founder Photo"}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageUpload(e, "coFounderImage")}
                  className="hidden"
                />
              </label>
              <input
                type="text"
                value={settings.coFounderImage}
                onChange={(e) =>
                  setSettings({ ...settings, coFounderImage: e.target.value })
                }
                placeholder="Or Co-Founder image URL"
                className="min-w-0 flex-1 rounded-xl border border-orange-200 bg-[#FFFCF8] px-3 py-2 text-xs text-[#24201D] outline-none focus:border-[#F97316]"
              />
            </div>
          </div>
        </section>

        {/* Social & Community Links */}
        <section className="space-y-5 rounded-3xl border border-orange-100 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-[#24201D]">
            Instagram, WhatsApp Channel &amp; Group Links
          </h2>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#75665B]">
              Instagram Profile URL
            </label>
            <input
              type="url"
              value={settings.instagramUrl}
              onChange={(e) =>
                setSettings({ ...settings, instagramUrl: e.target.value })
              }
              placeholder="https://instagram.com/xaviersinsight"
              className="w-full rounded-xl border border-orange-200 bg-[#FFFCF8] px-4 py-2.5 text-sm text-[#24201D] outline-none focus:border-[#F97316]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#75665B]">
              WhatsApp Channel URL
            </label>
            <input
              type="url"
              value={settings.whatsappChannelUrl}
              onChange={(e) =>
                setSettings({ ...settings, whatsappChannelUrl: e.target.value })
              }
              placeholder="https://whatsapp.com/channel/..."
              className="w-full rounded-xl border border-orange-200 bg-[#FFFCF8] px-4 py-2.5 text-sm text-[#24201D] outline-none focus:border-[#F97316]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#75665B]">
              WhatsApp Community Group URL
            </label>
            <input
              type="url"
              value={settings.whatsappGroupUrl}
              onChange={(e) =>
                setSettings({ ...settings, whatsappGroupUrl: e.target.value })
              }
              placeholder="https://chat.whatsapp.com/..."
              className="w-full rounded-xl border border-orange-200 bg-[#FFFCF8] px-4 py-2.5 text-sm text-[#24201D] outline-none focus:border-[#F97316]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#75665B]">
              Contact Email
            </label>
            <input
              type="email"
              value={settings.contactEmail}
              onChange={(e) =>
                setSettings({ ...settings, contactEmail: e.target.value })
              }
              placeholder="hello@xaviersinsight.in"
              className="w-full rounded-xl border border-orange-200 bg-[#FFFCF8] px-4 py-2.5 text-sm text-[#24201D] outline-none focus:border-[#F97316]"
            />
          </div>
        </section>
      </div>
    </form>
  );
}
