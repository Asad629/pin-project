import app from "@/app";
import request from "supertest";
import { describe, expect, it } from "vitest";

describe("Production hardening middleware", () => {
  describe("Security headers (Helmet)", () => {
    it("should set X-Content-Type-Options header", async () => {
      const res = await request(app).get("/");
      expect(res.headers["x-content-type-options"]).toBe("nosniff");
    });

    it("should set X-Frame-Options header", async () => {
      const res = await request(app).get("/");
      expect(res.headers["x-frame-options"]).toBe("SAMEORIGIN");
    });

    it("should remove X-Powered-By header", async () => {
      const res = await request(app).get("/");
      expect(res.headers["x-powered-by"]).toBeUndefined();
    });
  });

  describe("Request ID tracking", () => {
    it("should generate X-Request-Id when none provided", async () => {
      const res = await request(app).get("/");
      expect(res.headers["x-request-id"]).toBeDefined();
      expect(res.headers["x-request-id"]).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/,
      );
    });

    it("should echo back client-provided X-Request-Id", async () => {
      const clientId = "my-custom-request-id-123";
      const res = await request(app).get("/").set("X-Request-Id", clientId);
      expect(res.headers["x-request-id"]).toBe(clientId);
    });
  });

  describe("Request size limits", () => {
    it("should reject JSON payloads larger than 5mb", async () => {
      const largePayload = { data: "x".repeat(6 * 1024 * 1024) };
      const res = await request(app)
        .post("/api/v1/auth/login/email")
        .send(largePayload);
      expect(res.status).toBe(413);
    });
  });

  describe("Health check endpoint", () => {
    it("should return correct response shape without tenant header", async () => {
      const res = await request(app).get("/api/v1/health");
      expect([200, 503]).toContain(res.status);
      expect(res.body).toHaveProperty("status");
      expect(res.body).toHaveProperty("checks");
      expect(res.body.checks).toHaveProperty("database");
      expect(res.body.checks).toHaveProperty("redis");
      expect(["ok", "fail"]).toContain(res.body.checks.database);
      expect(["ok", "fail"]).toContain(res.body.checks.redis);
    });

    it("should return healthy status when all checks pass", async () => {
      const res = await request(app).get("/api/v1/health");
      if (res.status === 200) {
        expect(res.body.status).toBe("healthy");
      } else {
        expect(res.body.status).toBe("unhealthy");
      }
    });
  });

  describe("CORS", () => {
    it("should allow requests with no origin (mobile/server)", async () => {
      const res = await request(app).get("/");
      expect(res.status).not.toBe(403);
    });
  });

  describe("404 handler", () => {
    it("should return 404 for unknown routes", async () => {
      const res = await request(app).get("/api/v1/nonexistent-route");
      expect(res.status).toBe(404);
      expect(res.body.errors[0].detail).toBe("Not found");
    });
  });
});
