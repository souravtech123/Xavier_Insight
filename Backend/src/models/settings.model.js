function serializeSettingsRow(row) {
  if (!row) return null;
  return {
    id: Number(row.id),
    founderName: row.founder_name || "",
    founderTitle: row.founder_title || "",
    founderBio: row.founder_bio || "",
    founderImage: row.founder_image || "",
    coFounderName: row.co_founder_name || "",
    coFounderTitle: row.co_founder_title || "",
    coFounderImage: row.co_founder_image || "",
    instagramUrl: row.instagram_url || "",
    whatsappChannelUrl: row.whatsapp_channel_url || "",
    whatsappGroupUrl: row.whatsapp_group_url || "",
    contactEmail: row.contact_email || "",
    updatedAt: row.updated_at || "",
  };
}

module.exports = { serializeSettingsRow };
