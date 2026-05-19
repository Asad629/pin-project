import type { NextFunction, Request, Response } from "express";
import { afterEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { errorHandler } from "./errorHandler";

function createMockResponse() {
  const res = {
    statusCode: 0,
    body: undefined as unknown,
    status(code: number) {
      this.statusCode = code;
      return this;
    },
    json(payload: unknown) {
      this.body = payload;
      return this;
    },
  };
  return res as Response & { statusCode: number; body: unknown };
}

function createMockRequest(): Request {
  return {
    method: "POST",
    url: "/api/v1/test",
    requestId: "test-request-id",
  } as Request;
}

describe("errorHandler validation responses", () => {
  const originalNodeEnv = process.env.NODE_ENV;

  afterEach(() => {
    process.env.NODE_ENV = originalNodeEnv;
    vi.restoreAllMocks();
  });

  it("returns detailed validation messages outside production", () => {
    process.env.NODE_ENV = "test";

    const schema = z.object({
      status: z.enum(["OPEN", "CLOSED"]),
    });
    const parseResult = schema.safeParse({ status: "INVALID" });
    expect(parseResult.success).toBe(false);
    if (parseResult.success) return;

    const req = createMockRequest();
    const res = createMockResponse();
    const next = vi.fn() as NextFunction;

    errorHandler(parseResult.error, req, res, next);

    expect(res.statusCode).toBe(400);
    expect((res.body as { errors: Array<{ detail: string }> }).errors[0].detail)
      .toContain("OPEN");
    expect((res.body as { errors: Array<{ detail: string }> }).errors[0].detail)
      .toContain("CLOSED");
  });

  it("returns a generic validation message in production", () => {
    process.env.NODE_ENV = "production";

    const schema = z.object({
      status: z.enum(["OPEN", "CLOSED"]),
    });
    const parseResult = schema.safeParse({ status: "INVALID" });
    expect(parseResult.success).toBe(false);
    if (parseResult.success) return;

    const req = createMockRequest();
    const res = createMockResponse();
    const next = vi.fn() as NextFunction;

    errorHandler(parseResult.error, req, res, next);

    expect(res.statusCode).toBe(400);
    expect((res.body as { errors: Array<{ detail: string }> }).errors[0].detail)
      .toBe("One or more request fields are invalid.");
    expect(
      (res.body as { errors: Array<{ detail: string }> }).errors[0].detail,
    ).not.toContain("OPEN");
  });
});
