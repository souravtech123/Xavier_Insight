const { env } = require("./src/config/env");
const { createDatabase } = require("./src/db");
const { createApp } = require("./src/app");
const { ensureSeedImages } = require("./src/database/seeds/images.seed");

async function startServer() {
  ensureSeedImages(env.uploadsDir);
  const store = await createDatabase({
    connectionString: env.databaseUrl,
    ssl: env.pgSsl ? { rejectUnauthorized: false } : false,
    seed: true,
  });

  const app = createApp({ store, uploadsDir: env.uploadsDir });
  const server = app.listen(env.port, () => {
    console.log(`Xavier's Insight Express + PostgreSQL Backend running on http://localhost:${env.port}`);
  });

  async function shutdown() {
    server.close(async () => {
      await store.close();
      process.exit(0);
    });
  }

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

startServer().catch((err) => {
  console.error("Failed to start Xavier's Insight Backend:", err);
  process.exit(1);
});
