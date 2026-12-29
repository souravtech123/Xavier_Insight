const { createHttpError } = require("../utils/errors");
const { serializeSettingsRow } = require("../models/settings.model");

const DEFAULT_SETTINGS = {
  founderName: "Xavier's Insight Founders",
  founderTitle: "Founders & Campus Community Leads",
  founderBio:
    "Building St. Xavier's student-first platform for trips, fests, official updates, and career opportunities.",
  founderImage: "/uploads/seed/founder-1.svg",
  coFounderName: "",
  coFounderTitle: "",
  coFounderImage: "",
  instagramUrl: "https://instagram.com/xaviersinsight",
  whatsappChannelUrl: "https://whatsapp.com/channel/0029VaXavierInsight",
  whatsappGroupUrl: "https://chat.whatsapp.com/XavierInsightCommunity",
  contactEmail: "hello@xaviersinsight.in",
};

function createSettingsService(db) {
  async function ensureDefaultSettings() {
    const existingRes = await db.query("SELECT * FROM site_settings WHERE id = 1");
    if (existingRes.rows.length > 0) {
      return serializeSettingsRow(existingRes.rows[0]);
    }

    const now = new Date().toISOString();
    const res = await db.query(
      `
        INSERT INTO site_settings (
          id, founder_name, founder_title, founder_bio, founder_image,
          co_founder_name, co_founder_title, co_founder_image,
          instagram_url, whatsapp_channel_url, whatsapp_group_url,
          contact_email, updated_at
        ) VALUES (1, $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
        RETURNING *
      `,
      [
        DEFAULT_SETTINGS.founderName,
        DEFAULT_SETTINGS.founderTitle,
        DEFAULT_SETTINGS.founderBio,
        DEFAULT_SETTINGS.founderImage,
        DEFAULT_SETTINGS.coFounderName,
        DEFAULT_SETTINGS.coFounderTitle,
        DEFAULT_SETTINGS.coFounderImage,
        DEFAULT_SETTINGS.instagramUrl,
        DEFAULT_SETTINGS.whatsappChannelUrl,
        DEFAULT_SETTINGS.whatsappGroupUrl,
        DEFAULT_SETTINGS.contactEmail,
        now,
      ]
    );
    return serializeSettingsRow(res.rows[0]);
  }

  async function getSettings() {
    return ensureDefaultSettings();
  }

  async function updateSettings(payload) {
    if (!payload || typeof payload !== "object") {
      throw createHttpError(400, "Invalid settings payload.");
    }
    const current = await ensureDefaultSettings();
    const now = new Date().toISOString();

    const res = await db.query(
      `
        UPDATE site_settings SET
          founder_name = $1,
          founder_title = $2,
          founder_bio = $3,
          founder_image = $4,
          co_founder_name = $5,
          co_founder_title = $6,
          co_founder_image = $7,
          instagram_url = $8,
          whatsapp_channel_url = $9,
          whatsapp_group_url = $10,
          contact_email = $11,
          updated_at = $12
        WHERE id = 1
        RETURNING *
      `,
      [
        payload.founderName !== undefined
          ? String(payload.founderName).trim()
          : current.founderName,
        payload.founderTitle !== undefined
          ? String(payload.founderTitle).trim()
          : current.founderTitle,
        payload.founderBio !== undefined
          ? String(payload.founderBio).trim()
          : current.founderBio,
        payload.founderImage !== undefined
          ? String(payload.founderImage).trim()
          : current.founderImage,
        payload.coFounderName !== undefined
          ? String(payload.coFounderName).trim()
          : current.coFounderName,
        payload.coFounderTitle !== undefined
          ? String(payload.coFounderTitle).trim()
          : current.coFounderTitle,
        payload.coFounderImage !== undefined
          ? String(payload.coFounderImage).trim()
          : current.coFounderImage,
        payload.instagramUrl !== undefined
          ? String(payload.instagramUrl).trim()
          : current.instagramUrl,
        payload.whatsappChannelUrl !== undefined
          ? String(payload.whatsappChannelUrl).trim()
          : current.whatsappChannelUrl,
        payload.whatsappGroupUrl !== undefined
          ? String(payload.whatsappGroupUrl).trim()
          : current.whatsappGroupUrl,
        payload.contactEmail !== undefined
          ? String(payload.contactEmail).trim()
          : current.contactEmail,
        now,
      ]
    );

    return serializeSettingsRow(res.rows[0]);
  }

  return {
    ensureDefaultSettings,
    getSettings,
    updateSettings,
  };
}

module.exports = { createSettingsService };
