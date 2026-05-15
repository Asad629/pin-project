import Boom from "@hapi/boom";
import { Prisma } from "@pin/database/generated/client";
import * as Sentry from "@sentry/node";
import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { ErrorMessageOptions, generateErrorMessage } from "zod-error";
import { log } from "./logger";

const zodErrorOptions: ErrorMessageOptions = {
  delimiter: {
    component: "  ",
    error: " + ",
  },
  path: {
    enabled: true,
    type: "zodPathArray",
    label: "field: ",
  },
  code: {
    enabled: false,
  },
  message: {
    enabled: true,
    label: "",
  },
};

export function errorHandler(
  err: any,
  req: Request,
  res: Response,
  _next: NextFunction,
): void {
  let statusCode = 500;
  let message = "An unexpected error occurred";
  let errorName = "Internal Server Error";

  let code: string | undefined;

  // 1. Handle Boom Errors (Explicit HTTP errors)
  if (Boom.isBoom(err)) {
    statusCode = err.output.statusCode;
    errorName = err.output.payload.error;
    message = err.message;
    code = err.output.payload.code as string | undefined;
  }
  // 2. Handle Zod Validation Errors
  // Use structural check rather than instanceof — ZodErrors from the contracts
  // package use a different Zod instance and would fail an instanceof check.
  else if (
    err instanceof ZodError ||
    (err?.name === "ZodError" && Array.isArray(err?.issues))
  ) {
    statusCode = 400;
    errorName = "Bad Request";
    message = generateErrorMessage(err.issues, zodErrorOptions);
  }
  // 3. Handle HTTP errors with statusCode (e.g. PayloadTooLargeError from body-parser)
  else if (err.statusCode && err.statusCode >= 400 && err.statusCode < 500) {
    statusCode = err.statusCode;
    errorName = err.type || "Bad Request";
    message = err.message;
  }
  // 4. Handle Prisma Database Errors
  else if (err instanceof Prisma.PrismaClientKnownRequestError) {
    // Unique constraint violation
    if (err.code === "P2002") {
      statusCode = 409;
      errorName = "Conflict";
      const targets = (err.meta?.target as string[]) || [];
      const targetStr = targets.join(", ") || "value";
      message = `A record with this ${targetStr} already exists`;
    }
    // Record not found
    else if (err.code === "P2025") {
      statusCode = 404;
      errorName = "Not Found";
      message = (err.meta?.cause as string) || "Record not found";
    }
  }

  if (statusCode >= 500) {
    Sentry.captureException(err);
    log.error(
      { err, method: req.method, url: req.url, requestId: req.requestId },
      "Server error",
    );
  } else {
    log.warn(
      {
        method: req.method,
        url: req.url,
        statusCode,
        requestId: req.requestId,
      },
      message,
    );
  }

  res.status(statusCode).json({
    errors: [
      {
        status: String(statusCode),
        code: code || errorName,
        title: errorName,
        detail: message,
      },
    ],
  });
}
