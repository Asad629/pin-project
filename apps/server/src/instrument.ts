import * as Sentry from "@sentry/node";
import "dotenv/config";
import { readFileSync } from "fs";
import { resolve } from "path";

const { version } = JSON.parse(
  readFileSync(resolve(process.cwd(), "package.json"), "utf-8"),
);

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  release: version,
  enabled: process.env.NODE_ENV !== "development",
  environment: process.env.NODE_ENV ?? "production",
  sendDefaultPii: true,
  tracesSampleRate: process.env.NODE_ENV === "production" ? 0.2 : 1.0,
  profilesSampleRate: 0.1,
});
