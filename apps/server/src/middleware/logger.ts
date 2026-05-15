import pino from "pino";
import pinoHttp from "pino-http";

const isDev = process.env.NODE_ENV === "development";

export const log = pino({
  level: process.env.LOG_LEVEL || "info",
  ...(isDev && {
    transport: {
      target: "pino-pretty",
      options: {
        colorize: true,
        ignore: "pid,hostname,req,res,responseTime,reqId",
      },
    },
  }),
});

export const httpLogger = pinoHttp({
  logger: log,
  genReqId: (req) => (req as any).requestId,
  autoLogging: {
    ignore: (req) => req.url === "/",
  },
  customSuccessMessage: (req, res) => {
    if (isDev) {
      return `--> ${req.method} ${req.url} ${res.statusCode} ${
        res.getHeader("content-length") || ""
      }`;
    }
    return `${req.method} ${req.url}`;
  },
  customErrorMessage: (req, res) => {
    if (isDev) {
      return `--> ${req.method} ${req.url} ${res.statusCode}`;
    }
    return `${req.method} ${req.url}`;
  },
  customReceivedMessage: (req) => {
    if (isDev) {
      return `<-- ${req.method} ${req.url}`;
    }
    return `${req.method} ${req.url}`;
  },
});
