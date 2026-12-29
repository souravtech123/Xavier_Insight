function createHealthController() {
  return {
    check(_req, res) {
      res.status(200).json({ ok: true, timestamp: new Date().toISOString() });
    },
  };
}

module.exports = { createHealthController };
