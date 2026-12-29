async function seedSettings(db, settingsService) {
  await settingsService.ensureDefaultSettings();
}

module.exports = { seedSettings };
