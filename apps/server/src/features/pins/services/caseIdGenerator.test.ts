import { runWithTenant } from "@/lib/tenantContext";
import { SEED } from "@/utils/testing/helpers/seed-constants";
import { unscopedPrisma } from "@pin/database";
import type { Tenant } from "@pin/database/generated/client";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { generateCaseId } from "./caseIdGenerator";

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

afterAll(async () => {
  await unscopedPrisma.caseIdCounter.deleteMany({
    where: {
      tenantId: { in: [SEED.TENANT_ID, SEED.TENANT2_ID] },
    },
  });
});

describe("generateCaseId", () => {
  const year = new Date().getFullYear();

  it("should generate a case ID with correct format", async () => {
    const caseId = await runWithTenant(tenant1, async () => generateCaseId());

    expect(caseId).toMatch(/^INC-\d{4}-\d{4}-\d{4}$/);
    expect(caseId).toContain(`INC-${year}`);
  });

  it("should increment counter on successive calls for same tenant", async () => {
    const id1 = await runWithTenant(tenant1, async () => generateCaseId());
    const id2 = await runWithTenant(tenant1, async () => generateCaseId());

    const num1 = parseInt(id1.replace(/\D/g, "").slice(4));
    const num2 = parseInt(id2.replace(/\D/g, "").slice(4));
    expect(num2).toBe(num1 + 1);
  });

  it("should maintain separate counters per tenant", async () => {
    const t1Before = await runWithTenant(tenant1, async () => generateCaseId());

    const t2First = await runWithTenant(tenant2, async () => generateCaseId());
    expect(t2First).toBe(`INC-${year}-0000-0001`);

    const t1After = await runWithTenant(tenant1, async () => generateCaseId());

    const t1Num1 = parseInt(t1Before.replace(/\D/g, "").slice(4));
    const t1Num2 = parseInt(t1After.replace(/\D/g, "").slice(4));
    expect(t1Num2).toBe(t1Num1 + 1);
  });

  it("should handle concurrent calls from different tenants without duplicates within each tenant", async () => {
    const [t1Ids, t2Ids] = await Promise.all([
      Promise.all(
        Array.from({ length: 5 }, () =>
          runWithTenant(tenant1, async () => generateCaseId()),
        ),
      ),
      Promise.all(
        Array.from({ length: 5 }, () =>
          runWithTenant(tenant2, async () => generateCaseId()),
        ),
      ),
    ]);

    const t1Set = new Set(t1Ids);
    const t2Set = new Set(t2Ids);
    expect(t1Set.size).toBe(5);
    expect(t2Set.size).toBe(5);
  });

  it("should handle concurrent calls from the same tenant without duplicates", async () => {
    const ids = await Promise.all(
      Array.from({ length: 10 }, () =>
        runWithTenant(tenant1, async () => generateCaseId()),
      ),
    );

    const unique = new Set(ids);
    expect(unique.size).toBe(10);
  });

  it("should throw when called without tenant context", async () => {
    await expect(generateCaseId()).rejects.toThrow("No tenant context");
  });

  it("should produce sequential counters in the database", async () => {
    const t1Counter = await unscopedPrisma.caseIdCounter.findFirst({
      where: { tenantId: SEED.TENANT_ID, year },
    });
    const t2Counter = await unscopedPrisma.caseIdCounter.findFirst({
      where: { tenantId: SEED.TENANT2_ID, year },
    });

    expect(t1Counter).not.toBeNull();
    expect(t2Counter).not.toBeNull();
    expect(t1Counter!.counter).toBeGreaterThan(0);
    expect(t2Counter!.counter).toBeGreaterThan(0);
  });
});
