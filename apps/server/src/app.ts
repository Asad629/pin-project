import routes from "@/routes/v1";
import { createBullBoard } from "@bull-board/api";
import { BullMQAdapter } from "@bull-board/api/bullMQAdapter";
import { ExpressAdapter } from "@bull-board/express";
import { clerkMiddleware } from "@clerk/express";
import Boom from "@hapi/boom";
import bodyParser from "body-parser";
import compression from "compression";
import cors from "cors";
import express, {
  type NextFunction,
  type Request,
  type Response,
} from "express";
import basicAuth from "express-basic-auth";
import helmet from "helmet";
import { getNotificationQueue } from "./features/notifications/queue";
import { getCronQueue, getJobsQueue } from "./lib/jobs";
import { errorHandler } from "./middleware/errorHandler";
import { httpLogger, log } from "./middleware/logger";
import { requestIdMiddleware } from "./middleware/requestId";
import { tenantMiddleware } from "./middleware/tenant";

const app: express.Application = express();

app.set("trust proxy", 1);

app.use(helmet());

app.use(requestIdMiddleware);

app.use(compression());

const allowedOrigins = (process.env.CORS_ALLOWED_ORIGINS || "")
  .split(",")
  .filter(Boolean);

if (process.env.NODE_ENV === "production" && allowedOrigins.length === 0) {
  log.warn(
    "CORS_ALLOWED_ORIGINS is not set in production — CORS will reject all browser requests with an Origin header",
  );
}

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) {
        callback(null, true);
        return;
      }
      if (allowedOrigins.length > 0 && allowedOrigins.includes(origin)) {
        callback(null, true);
      } else if (
        allowedOrigins.length === 0 &&
        process.env.NODE_ENV !== "production"
      ) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
  }),
);

const serverAdapter = new ExpressAdapter();
serverAdapter.setBasePath("/admin/queues");

createBullBoard({
  queues: [
    new BullMQAdapter(getCronQueue()),
    new BullMQAdapter(getJobsQueue()),
    new BullMQAdapter(getNotificationQueue()),
  ],
  serverAdapter,
});

app.get("/.well-known/apple-app-site-association", (_req, res) => {
  res.setHeader("Content-Type", "application/json");
  res.json({
    applinks: {
      details: [
        {
          appIDs: [
            "S7Q8YJ6YQD.com.americandream.pinpoint",
            "S7Q8YJ6YQD.com.americandream.pinpoint.staging",
            "S7Q8YJ6YQD.com.americandream.pinpoint.dev",
          ],
          components: [
            { "/": "/pins/*" },
            { "/": "/equipment/*" },
            { "/": "/inventory/*" },
            { "/": "/locations/*" },
            { "/": "/incidents/*" },
            { "/": "/groups/*" },
            { "/": "/overview/*" },
            { "/": "/chat/*" },
            { "/": "/media-viewer/*" },
            { "/": "/request/*", exclude: true },
            { "/": "/login", exclude: true },
            { "/": "/auth/*", exclude: true },
          ],
        },
      ],
    },
  });
});

app.get("/.well-known/assetlinks.json", (_req, res) => {
  res.json([
    {
      relation: ["delegate_permission/common.handle_all_urls"],
      target: {
        namespace: "android_app",
        package_name: "com.americandream.pinpoint",
        sha256_cert_fingerprints: [
          "29:AD:29:C3:D0:16:8E:10:CB:51:8D:35:B3:6A:19:BD:57:D5:6E:DC:AC:B4:A7:1B:66:D5:7F:2F:14:DE:E2:54",
        ],
      },
    },
    {
      relation: ["delegate_permission/common.handle_all_urls"],
      target: {
        namespace: "android_app",
        package_name: "com.americandream.pinpoint.staging",
        sha256_cert_fingerprints: [
          "29:AD:29:C3:D0:16:8E:10:CB:51:8D:35:B3:6A:19:BD:57:D5:6E:DC:AC:B4:A7:1B:66:D5:7F:2F:14:DE:E2:54",
        ],
      },
    },
    {
      relation: ["delegate_permission/common.handle_all_urls"],
      target: {
        namespace: "android_app",
        package_name: "com.americandream.pinpoint.dev",
        sha256_cert_fingerprints: [
          "29:AD:29:C3:D0:16:8E:10:CB:51:8D:35:B3:6A:19:BD:57:D5:6E:DC:AC:B4:A7:1B:66:D5:7F:2F:14:DE:E2:54",
        ],
      },
    },
  ]);
});

app.use(
  bodyParser.json({
    limit: "5mb",
    verify: (req: Request, _res, buf) => {
      if (req.url?.includes("/webhook")) req.rawBody = buf.toString();
    },
  }),
);
app.use(express.urlencoded({ extended: true, limit: "5mb" }));

if (process.env.CLERK_PUBLISHABLE_KEY) {
  app.use(clerkMiddleware());
}

const bullUser = process.env.BULL_BOARD_USERNAME;
const bullPass = process.env.BULL_BOARD_PASSWORD;

if (!bullUser || !bullPass) {
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "BULL_BOARD_USERNAME and BULL_BOARD_PASSWORD must be set in production",
    );
  }

  log.warn("Bull board disabled because credentials are not configured");
} else {
  app.use(
    "/admin/queues",
    basicAuth({
      authorizer: (username: string, password: string) => {
        const usernameMatches = basicAuth.safeCompare(username, bullUser);
        const passwordMatches = basicAuth.safeCompare(password, bullPass);

        return Boolean(Number(usernameMatches) & Number(passwordMatches));
      },
      challenge: true,
    }),
    serverAdapter.getRouter(),
  );
}

app.use(tenantMiddleware);
app.use(httpLogger);

app.get("/", (_req: Request, res: Response) => {
  res.send("This is homepage of pinpoint project (pipeline test)");
});

app.use("/api/v1", routes);

app.use((req: Request, _res: Response, next: NextFunction) => {
  log.warn({ path: req.path, method: req.method }, "Route not found");
  next(Boom.notFound("Not found"));
});

app.use(errorHandler);

export default app;
