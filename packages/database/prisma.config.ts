import { config as loadEnv } from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig, env } from "prisma/config";

const packageDir = path.dirname(fileURLToPath(import.meta.url));

loadEnv({ path: path.join(packageDir, ".env"), quiet: true });
loadEnv({
  path: path.resolve(packageDir, "../../apps/server/.env"),
  override: false,
  quiet: true,
});

export default defineConfig({
  schema: "prisma/schema/",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url: env("DATABASE_URL"),
  },
});
