import { SEED } from "@/utils/testing/helpers/seed-constants";
import { unscopedPrisma } from "@pin/database";
import type { Tenant } from "@pin/database/generated/client";
import { beforeAll, describe, expect, it } from "vitest";
import {
  getTenant,
  getTenantId,
  runWithTenant,
  tenantStore,
} from "./tenantContext";

let tenant1: Tenant;
let tenant2: Tenant;

beforeAll(async () => {
  [tenant1, tenant2] = (await Promise.all([
    unscopedPrisma.tenant.findUniqueOrThrow({ where: { id: SEED.TENANT_ID } }),
    unscopedPrisma.tenant.findUniqueOrThrow({ where: { id: SEED.TENANT2_ID } }),
  ])) as [Tenant, Tenant];
});

describe("tenantContext", () => {
  describe("runWithTenant", () => {
    it("should set tenant context for synchronous code", () => {
      runWithTenant(tenant1, () => {
        expect(getTenantId()).toBe(SEED.TENANT_ID);
        expect(getTenant()).toEqual(tenant1);
      });
    });

    it("should propagate context through async operations", async () => {
      await runWithTenant(tenant1, async () => {
        await new Promise((r) => setTimeout(r, 10));
        expect(getTenantId()).toBe(SEED.TENANT_ID);
        expect(getTenant()).toEqual(tenant1);
      });
    });

    it("should isolate concurrent async contexts between tenants", async () => {
      const [r1, r2] = await Promise.all([
        runWithTenant(tenant1, async () => {
          await new Promise((r) => setTimeout(r, 20));
          return getTenantId();
        }),
        runWithTenant(tenant2, async () => {
          await new Promise((r) => setTimeout(r, 10));
          return getTenantId();
        }),
      ]);

      expect(r1).toBe(SEED.TENANT_ID);
      expect(r2).toBe(SEED.TENANT2_ID);
    });

    it("should use innermost context when nested", () => {
      runWithTenant(tenant1, () => {
        expect(getTenantId()).toBe(SEED.TENANT_ID);

        runWithTenant(tenant2, () => {
          expect(getTenantId()).toBe(SEED.TENANT2_ID);
        });

        expect(getTenantId()).toBe(SEED.TENANT_ID);
      });
    });
  });

  describe("getTenant / getTenantId", () => {
    it("should throw when called outside runWithTenant", () => {
      expect(() => getTenantId()).toThrow(
        "No tenant context — are you inside runWithTenant()?",
      );
      expect(() => getTenant()).toThrow(
        "No tenant context — are you inside runWithTenant()?",
      );
    });
  });

  describe("tenantStore", () => {
    it("should return undefined store outside context", () => {
      expect(tenantStore.getStore()).toBeUndefined();
    });

    it("should return store with correct data inside context", () => {
      runWithTenant(tenant1, () => {
        const store = tenantStore.getStore();
        expect(store).toBeDefined();
        expect(store!.tenantId).toBe(SEED.TENANT_ID);
        expect(store!.tenant).toEqual(tenant1);
      });
    });
  });
});
