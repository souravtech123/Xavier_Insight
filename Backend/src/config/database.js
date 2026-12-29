const { Pool } = require("pg");
const { env } = require("./env");
const { initializeSchema } = require("../database/schema");

async function openDatabasePool(options = {}) {
  if (options.pool) {
    await initializeSchema(options.pool);
    return options.pool;
  }

  const connectionString = options.connectionString || env.databaseUrl;
  const ssl =
    options.ssl !== undefined
      ? options.ssl
      : env.pgSsl
        ? { rejectUnauthorized: false }
        : undefined;

  const pool = new Pool({
    connectionString,
    ssl,
    max: options.max || env.pgPoolMax,
    idleTimeoutMillis: 30000,
  });

  await initializeSchema(pool);
  return pool;
}

module.exports = { openDatabasePool };
