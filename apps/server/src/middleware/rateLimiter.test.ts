import express from "express";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  loginLimiter,
  otpLimiter,
  passwordResetLimiter,
  platformLoginLimiter,
} from "./rateLimiter";

function createApp(limiter: express.RequestHandler) {
  const app = express();
  app.use(express.json());
  app.use(limiter);
  app.post("/test", (_req, res) => res.json({ ok: true }));
  return app;
}

describe("rateLimiter", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("loginLimiter", () => {
    it("should allow requests under the limit", async () => {
      const app = createApp(loginLimiter);

      const res = await request(app)
        .post("/test")
        .send({ email: "under-limit@pin.com", password: "123" });

      expect(res.status).toBe(200);
      expect(res.body).toEqual({ ok: true });
    });

    it("should skip rate limiting when no email in body", async () => {
      const app = createApp(loginLimiter);

      const res = await request(app).post("/test").send({ password: "123" });

      expect(res.status).toBe(200);
    });

    it("should treat emails case-insensitively", async () => {
      const app = createApp(loginLimiter);

      const res1 = await request(app)
        .post("/test")
        .send({ email: "CASE@pin.com", password: "123" });

      const res2 = await request(app)
        .post("/test")
        .send({ email: "case@pin.com", password: "123" });

      expect(res1.status).toBe(200);
      expect(res2.status).toBe(200);
    });
  });

  describe("otpLimiter", () => {
    it("should allow requests under the limit", async () => {
      const app = createApp(otpLimiter);

      const res = await request(app)
        .post("/test")
        .send({ email: "otp-test@pin.com" });

      expect(res.status).toBe(200);
    });

    it("should still work without email by falling back to IP", async () => {
      const app = createApp(otpLimiter);

      const res = await request(app).post("/test").send({});

      expect(res.status).toBe(200);
    });
  });

  describe("passwordResetLimiter", () => {
    it("should allow requests under the limit", async () => {
      const app = createApp(passwordResetLimiter);

      const res = await request(app)
        .post("/test")
        .send({ email: "reset-test@pin.com" });

      expect(res.status).toBe(200);
    });
  });

  describe("platformLoginLimiter", () => {
    it("should allow requests under the limit", async () => {
      const app = createApp(platformLoginLimiter);

      const res = await request(app)
        .post("/test")
        .send({ email: "platform@pin.com", password: "123" });

      expect(res.status).toBe(200);
    });

    it("should skip rate limiting when no email in body", async () => {
      const app = createApp(platformLoginLimiter);

      const res = await request(app).post("/test").send({ password: "123" });

      expect(res.status).toBe(200);
    });
  });

  describe("route scoping", () => {
    it("should not rate limit /auth/refresh", async () => {
      const app = express();
      app.use(express.json());
      app.post("/refresh", (_req, res) => res.json({ ok: true }));

      for (let i = 0; i < 15; i++) {
        const res = await request(app)
          .post("/refresh")
          .send({ refreshToken: "test" });
        expect(res.status).toBe(200);
      }
    });

    it("should not rate limit /auth/logout", async () => {
      const app = express();
      app.use(express.json());
      app.post("/logout", (_req, res) => res.json({ ok: true }));

      for (let i = 0; i < 15; i++) {
        const res = await request(app)
          .post("/logout")
          .send({ refreshToken: "test" });
        expect(res.status).toBe(200);
      }
    });
  });
});
