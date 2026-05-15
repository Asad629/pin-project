import type { Request, Response } from "express";
import { beforeEach, describe, expect, it, vi } from "vitest";

const clerkMocks = vi.hoisted(() => ({
  getAuth: vi.fn(),
  getUser: vi.fn(),
}));

vi.mock("@clerk/express", () => ({
  getAuth: clerkMocks.getAuth,
  clerkClient: {
    users: {
      getUser: clerkMocks.getUser,
    },
  },
}));

import { requireSuperAdmin } from "@/middleware/requireSuperAdmin";

function mockRequest(): Request {
  return {
    headers: {
      "user-agent": "vitest",
      "x-forwarded-for": "203.0.113.10, 10.0.0.1",
    },
    ip: "127.0.0.1",
  } as unknown as Request;
}

function mockClerkUser(overrides: Record<string, unknown> = {}) {
  return {
    id: "clerk_user_1",
    firstName: "Ada",
    lastName: "Lovelace",
    primaryEmailAddressId: "email_1",
    emailAddresses: [{ id: "email_1", emailAddress: "ada@example.com" }],
    ...overrides,
  };
}

describe("requireSuperAdmin", () => {
  beforeEach(() => {
    clerkMocks.getAuth.mockReset();
    clerkMocks.getUser.mockReset();
  });

  it("requires Clerk authentication", async () => {
    clerkMocks.getAuth.mockReturnValue({});

    const next = vi.fn();
    await requireSuperAdmin(mockRequest(), {} as Response, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(next.mock.calls[0]?.[0].output.statusCode).toBe(401);
    expect(next.mock.calls[0]?.[0].message).toBe(
      "Clerk authentication required.",
    );
  });

  it("allows any Clerk-authenticated user", async () => {
    clerkMocks.getAuth.mockReturnValue({ userId: "clerk_user_1" });
    clerkMocks.getUser.mockResolvedValue(
      mockClerkUser({
        emailAddresses: [{ id: "email_1", emailAddress: "owner@example.com" }],
      }),
    );

    const req = mockRequest();
    const next = vi.fn();
    await requireSuperAdmin(req, {} as Response, next);

    expect(next).toHaveBeenCalledWith();
    expect(req.audit).toEqual(
      expect.objectContaining({
        id: "clerk_user_1",
        email: "owner@example.com",
        ipAddress: "203.0.113.10",
      }),
    );
  });
});
