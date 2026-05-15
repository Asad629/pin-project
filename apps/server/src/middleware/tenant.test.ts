import { SEED } from "@/utils/testing/helpers/seed-constants";
import { as, noTenant } from "@/utils/testing/helpers/test-users";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/features/chat/streamClient", () => ({
  syncPinChat: vi.fn().mockResolvedValue(undefined),
  syncDepartmentChat: vi.fn().mockResolvedValue(undefined),
  deleteDepartmentChannel: vi.fn().mockResolvedValue(undefined),
  getOrCreatePinChannel: vi.fn().mockResolvedValue(undefined),
  softDeletePinChannel: vi.fn().mockResolvedValue(undefined),
  restorePinChannel: vi.fn().mockResolvedValue(undefined),
  streamServerClient: {
    channel: vi.fn().mockReturnValue({
      query: vi.fn().mockResolvedValue({ members: {} }),
      sendMessage: vi.fn().mockResolvedValue(undefined),
    }),
  },
}));

vi.mock("@/features/pins/services/seriesCount", () => ({
  addSeriesInstanceCounts: vi
    .fn()
    .mockImplementation((_prisma, pins) =>
      Promise.resolve(pins.map((p: any) => ({ ...p, seriesCount: 5 }))),
    ),
}));

describe("Tenant middleware + scoping (HTTP layer)", () => {
  it("should return 401 when auth token is missing", async () => {
    const res = await noTenant().get("/api/v1/departments");
    expect(res.status).toBe(401);
    expect(res.text).toContain("Access denied. Token missing.");
  });

  it("should only return tenant 1 departments for AD tenant code", async () => {
    const res = await as("admin").get("/api/v1/departments");
    expect(res.status).toBe(200);

    const depts = res.body.data;
    expect(depts.length).toBeGreaterThan(0);

    const t2Dept = depts.find((d: any) => d.id === SEED.T2_DEPT_ID);
    expect(t2Dept).toBeUndefined();
  });

  it("should only return tenant 2 departments for T2 tenant code", async () => {
    const res = await as("tenant2Admin").get("/api/v1/departments");

    expect(res.status).toBe(200);

    const depts = res.body.data;
    expect(depts.length).toBe(1);
    expect(depts[0].id).toBe(SEED.T2_DEPT_ID);
    expect(depts[0].name).toBe("T2 Operations");
  });

  it("should return 404 when tenant 1 tries to access tenant 2 pin by ID", async () => {
    const res = await as("admin").get(`/api/v1/pins/${SEED.T2_PIN_ID}`);
    expect(res.status).toBe(404);
  });
});
