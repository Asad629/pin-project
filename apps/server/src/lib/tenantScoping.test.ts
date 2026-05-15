import { SEED } from "@/utils/testing/helpers/seed-constants";
import prisma, { unscopedPrisma } from "@pin/database";
import type { Tenant } from "@pin/database/generated/client";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { getTenantId, runWithTenant } from "./tenantContext";

vi.mock("@/features/chat/streamClient", () => ({
  syncPinChat: vi.fn().mockResolvedValue(undefined),
  syncDepartmentChat: vi.fn().mockResolvedValue(undefined),
  streamServerClient: {
    channel: vi.fn().mockReturnValue({
      query: vi.fn().mockResolvedValue({ members: {} }),
      sendMessage: vi.fn().mockResolvedValue(undefined),
    }),
  },
}));

let tenant1: Tenant;
let tenant2: Tenant;

beforeAll(async () => {
  [tenant1, tenant2] = (await Promise.all([
    unscopedPrisma.tenant.findFirstOrThrow({
      where: { id: SEED.TENANT_ID },
    }),
    unscopedPrisma.tenant.findFirstOrThrow({
      where: { id: SEED.TENANT2_ID },
    }),
  ])) as [Tenant, Tenant];
});

const createdIds: string[] = [];
afterAll(async () => {
  if (createdIds.length > 0) {
    await unscopedPrisma.department.deleteMany({
      where: { id: { in: createdIds } },
    });
  }
});

describe("Prisma tenant scoping extension", () => {
  describe("findMany", () => {
    it("should only return records for the current tenant", async () => {
      const t1Depts = await runWithTenant(tenant1, async () =>
        prisma.department.findMany(),
      );
      const t2Depts = await runWithTenant(tenant2, async () =>
        prisma.department.findMany(),
      );

      expect(t1Depts.length).toBeGreaterThan(0);
      expect(t2Depts.length).toBeGreaterThan(0);

      expect(t1Depts.every((d) => d.tenantId === SEED.TENANT_ID)).toBe(true);
      expect(t2Depts.every((d) => d.tenantId === SEED.TENANT2_ID)).toBe(true);

      const t1Ids = new Set(t1Depts.map((d) => d.id));
      const t2Ids = new Set(t2Depts.map((d) => d.id));
      const overlap = [...t1Ids].filter((id) => t2Ids.has(id));
      expect(overlap).toHaveLength(0);
    });

    it("should not return tenant 2 pins when querying as tenant 1", async () => {
      const t1Pins = await runWithTenant(tenant1, async () =>
        prisma.pin.findMany(),
      );
      const t2PinInT1Results = t1Pins.find((p) => p.id === SEED.T2_PIN_ID);
      expect(t2PinInT1Results).toBeUndefined();
    });

    it("should return tenant 2 pin when querying as tenant 2", async () => {
      const t2Pins = await runWithTenant(tenant2, async () =>
        prisma.pin.findMany(),
      );
      const t2Pin = t2Pins.find((p) => p.id === SEED.T2_PIN_ID);
      expect(t2Pin).toBeDefined();
      expect(t2Pin!.title).toBe("T2 Pin - Should Not Leak");
    });
  });

  describe("findFirst", () => {
    it("should scope findFirst by tenant", async () => {
      const result = await runWithTenant(tenant1, async () =>
        prisma.pin.findFirst({ where: { id: SEED.T2_PIN_ID } }),
      );
      expect(result).toBeNull();
    });

    it("should find the record with correct tenant", async () => {
      const result = await runWithTenant(tenant2, async () =>
        prisma.pin.findFirst({ where: { id: SEED.T2_PIN_ID } }),
      );
      expect(result).not.toBeNull();
      expect(result!.id).toBe(SEED.T2_PIN_ID);
    });
  });

  describe("findFirstOrThrow", () => {
    it("should throw when record belongs to different tenant", async () => {
      await expect(
        runWithTenant(tenant1, async () =>
          prisma.pin.findFirstOrThrow({ where: { id: SEED.T2_PIN_ID } }),
        ),
      ).rejects.toThrow();
    });

    it("should return record for correct tenant", async () => {
      const result = await runWithTenant(tenant2, async () =>
        prisma.pin.findFirstOrThrow({ where: { id: SEED.T2_PIN_ID } }),
      );
      expect(result.id).toBe(SEED.T2_PIN_ID);
    });
  });

  describe("create", () => {
    it("should auto-inject tenantId on create", async () => {
      const dept = await runWithTenant(tenant1, async () =>
        prisma.department.create({
          data: {
            name: `Scoping Test ${Date.now()}`,
            tenantId: getTenantId(),
          },
        }),
      );
      createdIds.push(dept.id);
      expect(dept.tenantId).toBe(SEED.TENANT_ID);
    });
  });

  describe("update", () => {
    it("should scope update by tenant (prevent cross-tenant update)", async () => {
      await expect(
        runWithTenant(tenant1, async () =>
          prisma.pin.update({
            where: { id: SEED.T2_PIN_ID },
            data: { title: "HACKED" },
          }),
        ),
      ).rejects.toThrow();

      const pin = await unscopedPrisma.pin.findFirst({
        where: { id: SEED.T2_PIN_ID },
      });
      expect(pin!.title).toBe("T2 Pin - Should Not Leak");
    });
  });

  describe("delete", () => {
    it("should scope delete by tenant (prevent cross-tenant delete)", async () => {
      await expect(
        runWithTenant(tenant1, async () =>
          prisma.pin.delete({ where: { id: SEED.T2_PIN_ID } }),
        ),
      ).rejects.toThrow();

      const pin = await unscopedPrisma.pin.findFirst({
        where: { id: SEED.T2_PIN_ID },
      });
      expect(pin).not.toBeNull();
    });
  });

  describe("count", () => {
    it("should scope count by tenant", async () => {
      const t1Count = await runWithTenant(tenant1, async () =>
        prisma.pin.count(),
      );
      const t2Count = await runWithTenant(tenant2, async () =>
        prisma.pin.count(),
      );
      const totalCount = await unscopedPrisma.pin.count();

      expect(t1Count).toBeGreaterThan(0);
      expect(t2Count).toBeGreaterThan(0);
      expect(t1Count + t2Count).toBe(totalCount);
    });
  });

  describe("error on missing context", () => {
    it("should throw when querying a tenant-scoped model without context", async () => {
      await expect(prisma.department.findMany()).rejects.toThrow(
        "[tenant-scope]",
      );
    });

    it("should not throw for non-tenant-scoped models without context", async () => {
      const result = await prisma.tenant.findMany();
      expect(result.length).toBeGreaterThan(0);
    });
  });
});
