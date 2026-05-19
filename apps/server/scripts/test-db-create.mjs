import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";

const { Client } = pg;

const scriptDir = dirname(fileURLToPath(import.meta.url));

function loadDatabaseUrl() {
  if (process.env.DATABASE_URL) {
    return process.env.DATABASE_URL;
  }

  const envPath = resolve(scriptDir, "../.env.test");
  const content = readFileSync(envPath, "utf8");
  const match = content.match(/^DATABASE_URL=(.+)$/m);

  if (!match) {
    throw new Error("DATABASE_URL not found in .env.test or environment");
  }

  return match[1].trim();
}

function parsePostgresUrl(databaseUrl) {
  const url = new URL(databaseUrl.replace(/^postgresql:/, "http:"));
  const database = decodeURIComponent(url.pathname.replace(/^\//, ""));

  if (!database) {
    throw new Error("DATABASE_URL must include a database name");
  }

  return {
    host: url.hostname,
    port: url.port ? Number(url.port) : 5432,
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database,
  };
}

async function recreateTestDatabase() {
  const databaseUrl = loadDatabaseUrl();
  const target = parsePostgresUrl(databaseUrl);

  const admin = new Client({
    host: target.host,
    port: target.port,
    user: target.user,
    password: target.password,
    database: "postgres",
  });

  await admin.connect();

  try {
    await admin.query(
      `SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname = $1 AND pid <> pg_backend_pid()`,
      [target.database],
    );
    await admin.query(`DROP DATABASE IF EXISTS "${target.database}"`);
    await admin.query(`CREATE DATABASE "${target.database}"`);
    console.log(`Recreated database "${target.database}" at ${target.host}:${target.port}`);
  } finally {
    await admin.end();
  }
}

recreateTestDatabase().catch((error) => {
  console.error(error.message || error);
  process.exit(1);
});
