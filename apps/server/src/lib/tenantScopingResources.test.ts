import { SEED } from "@/utils/testing/helpers/seed-constants";
import prisma, { unscopedPrisma } from "@pin/database";
import type { Tenant } from "@pin/database/generated/client";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { runWithTenant } from "./tenantContext";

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

const cleanupFns: Array<() => Promise<unknown>> = [];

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
  for (const fn of cleanupFns.reverse()) {
    try {
      await fn();
    } catch {
      // record may already be cleaned up
    }
  }
});

describe("Tenant scoping — Equipment", () => {
  let t2EquipmentTypeId: string;
  let t2ManufacturerId: string;
  let t2EquipmentId: string;

  beforeAll(async () => {
    const t2EquipmentType = await unscopedPrisma.equipmentType.create({
      data: {
        name: `T2 Type ${Date.now()}`,
        tenantId: SEED.TENANT2_ID,
      },
    });
    t2EquipmentTypeId = t2EquipmentType.id;

    const t2Manufacturer = await unscopedPrisma.manufacturer.create({
      data: {
        name: `T2 Manufacturer ${Date.now()}`,
        tenantId: SEED.TENANT2_ID,
      },
    });
    t2ManufacturerId = t2Manufacturer.id;

    const t2Equipment = await unscopedPrisma.equipment.create({
      data: {
        name: `T2 Equipment ${Date.now()}`,
        equipmentTypeId: t2EquipmentTypeId,
        manufacturerId: t2ManufacturerId,
        condition: "GOOD",
        createdById: SEED.T2_MANAGER_ID,
        tenantId: SEED.TENANT2_ID,
      },
    });
    t2EquipmentId = t2Equipment.id;

    // Order matters: equipment first, then types/manufacturers
    cleanupFns.push(
      () => unscopedPrisma.equipment.delete({ where: { id: t2EquipmentId } }),
      () =>
        unscopedPrisma.equipmentType.delete({
          where: { id: t2EquipmentTypeId },
        }),
      () =>
        unscopedPrisma.manufacturer.delete({
          where: { id: t2ManufacturerId },
        }),
    );
  });

  describe("EquipmentType", () => {
    it("should only return equipment types for the current tenant", async () => {
      const t1Types = await runWithTenant(tenant1, async () =>
        prisma.equipmentType.findMany(),
      );
      const t2Types = await runWithTenant(tenant2, async () =>
        prisma.equipmentType.findMany(),
      );

      expect(t1Types.length).toBeGreaterThan(0);
      expect(t2Types.length).toBeGreaterThan(0);
      expect(t1Types.every((t) => t.tenantId === SEED.TENANT_ID)).toBe(true);
      expect(t2Types.every((t) => t.tenantId === SEED.TENANT2_ID)).toBe(true);

      const t1Ids = new Set(t1Types.map((t) => t.id));
      const t2Ids = new Set(t2Types.map((t) => t.id));
      expect([...t1Ids].filter((id) => t2Ids.has(id))).toHaveLength(0);
    });

    it("should not find T2 equipment type when querying as T1", async () => {
      const result = await runWithTenant(tenant1, async () =>
        prisma.equipmentType.findFirst({ where: { id: t2EquipmentTypeId } }),
      );
      expect(result).toBeNull();
    });
  });

  describe("Manufacturer", () => {
    it("should only return manufacturers for the current tenant", async () => {
      const t1Manufacturers = await runWithTenant(tenant1, async () =>
        prisma.manufacturer.findMany(),
      );
      const t2Manufacturers = await runWithTenant(tenant2, async () =>
        prisma.manufacturer.findMany(),
      );

      expect(t1Manufacturers.length).toBeGreaterThan(0);
      expect(t2Manufacturers.length).toBeGreaterThan(0);
      expect(t1Manufacturers.every((m) => m.tenantId === SEED.TENANT_ID)).toBe(
        true,
      );
      expect(t2Manufacturers.every((m) => m.tenantId === SEED.TENANT2_ID)).toBe(
        true,
      );
    });

    it("should not find T2 manufacturer when querying as T1", async () => {
      const result = await runWithTenant(tenant1, async () =>
        prisma.manufacturer.findFirst({ where: { id: t2ManufacturerId } }),
      );
      expect(result).toBeNull();
    });
  });

  describe("Equipment", () => {
    it("should throw when querying Equipment without tenant context", async () => {
      await expect(prisma.equipment.findMany()).rejects.toThrow(
        "[tenant-scope]",
      );
    });

    it("should only return equipment for the current tenant", async () => {
      const t1Equipment = await runWithTenant(tenant1, async () =>
        prisma.equipment.findMany(),
      );
      const t2Equipment = await runWithTenant(tenant2, async () =>
        prisma.equipment.findMany(),
      );

      expect(t1Equipment.length).toBeGreaterThan(0);
      expect(t2Equipment.length).toBeGreaterThan(0);
      expect(t1Equipment.every((e) => e.tenantId === SEED.TENANT_ID)).toBe(
        true,
      );
      expect(t2Equipment.every((e) => e.tenantId === SEED.TENANT2_ID)).toBe(
        true,
      );

      const t1Ids = new Set(t1Equipment.map((e) => e.id));
      expect(t1Ids.has(t2EquipmentId)).toBe(false);
    });

    it("should not find T2 equipment when querying as T1", async () => {
      const result = await runWithTenant(tenant1, async () =>
        prisma.equipment.findFirst({ where: { id: t2EquipmentId } }),
      );
      expect(result).toBeNull();
    });

    it("should scope count by tenant", async () => {
      const t1Count = await runWithTenant(tenant1, async () =>
        prisma.equipment.count(),
      );
      const t2Count = await runWithTenant(tenant2, async () =>
        prisma.equipment.count(),
      );
      const totalCount = await unscopedPrisma.equipment.count();

      expect(t1Count).toBeGreaterThan(0);
      expect(t2Count).toBeGreaterThan(0);
      expect(t1Count + t2Count).toBe(totalCount);
    });

    it("should scope groupBy by tenant", async () => {
      const t1Groups = await runWithTenant(tenant1, async () =>
        prisma.equipment.groupBy({
          by: ["condition"],
          _count: { _all: true },
        }),
      );
      const t2Groups = await runWithTenant(tenant2, async () =>
        prisma.equipment.groupBy({
          by: ["condition"],
          _count: { _all: true },
        }),
      );

      const t1Total = t1Groups.reduce((s, g) => s + g._count._all, 0);
      const t2Total = t2Groups.reduce((s, g) => s + g._count._all, 0);

      expect(t1Total).toBeGreaterThan(0);
      expect(t2Total).toBeGreaterThan(0);

      const unscopedTotal = await unscopedPrisma.equipment.count();
      expect(t1Total + t2Total).toBe(unscopedTotal);
    });

    it("should prevent cross-tenant update", async () => {
      await expect(
        runWithTenant(tenant1, async () =>
          prisma.equipment.update({
            where: { id: t2EquipmentId },
            data: { name: "HACKED" },
          }),
        ),
      ).rejects.toThrow();

      const equipment = await unscopedPrisma.equipment.findFirst({
        where: { id: t2EquipmentId },
      });
      expect(equipment!.name).not.toBe("HACKED");
    });

    it("should prevent cross-tenant delete", async () => {
      await expect(
        runWithTenant(tenant1, async () =>
          prisma.equipment.delete({ where: { id: t2EquipmentId } }),
        ),
      ).rejects.toThrow();

      const equipment = await unscopedPrisma.equipment.findFirst({
        where: { id: t2EquipmentId },
      });
      expect(equipment).not.toBeNull();
    });
  });
});

describe("Tenant scoping — Incident", () => {
  let t2IncidentId: string;

  beforeAll(async () => {
    const t2Incident = await unscopedPrisma.incident.create({
      data: {
        title: "T2 Incident - Should Not Leak",
        description: "Belongs to tenant 2",
        incidentType: "SECURITY",
        caseId: `T2-INC-${Date.now()}`,
        reportedById: SEED.T2_MANAGER_ID,
        tenantId: SEED.TENANT2_ID,
      },
    });
    t2IncidentId = t2Incident.id;
    cleanupFns.push(() =>
      unscopedPrisma.incident.delete({ where: { id: t2IncidentId } }),
    );
  });

  it("should not find T2 incident when querying as T1", async () => {
    const result = await runWithTenant(tenant1, async () =>
      prisma.incident.findFirst({ where: { id: t2IncidentId } }),
    );
    expect(result).toBeNull();
  });

  it("should find T2 incident when querying as T2", async () => {
    const result = await runWithTenant(tenant2, async () =>
      prisma.incident.findFirst({ where: { id: t2IncidentId } }),
    );
    expect(result).not.toBeNull();
    expect(result!.id).toBe(t2IncidentId);
  });

  it("should scope findMany by tenant", async () => {
    const t1Incidents = await runWithTenant(tenant1, async () =>
      prisma.incident.findMany(),
    );
    const t2Incidents = await runWithTenant(tenant2, async () =>
      prisma.incident.findMany(),
    );

    expect(t2Incidents.length).toBeGreaterThan(0);
    expect(t1Incidents.every((i) => i.tenantId === SEED.TENANT_ID)).toBe(true);
    expect(t2Incidents.every((i) => i.tenantId === SEED.TENANT2_ID)).toBe(true);

    const t2IncidentInT1 = t1Incidents.find((i) => i.id === t2IncidentId);
    expect(t2IncidentInT1).toBeUndefined();
  });

  it("should prevent cross-tenant update", async () => {
    await expect(
      runWithTenant(tenant1, async () =>
        prisma.incident.update({
          where: { id: t2IncidentId },
          data: { title: "HACKED" },
        }),
      ),
    ).rejects.toThrow();

    const incident = await unscopedPrisma.incident.findFirst({
      where: { id: t2IncidentId },
    });
    expect(incident!.title).toBe("T2 Incident - Should Not Leak");
  });
});

describe("Tenant scoping — Inventory", () => {
  let t2InventoryId: string;

  beforeAll(async () => {
    const category = await unscopedPrisma.inventoryCategory.findFirst();

    const t2Inventory = await unscopedPrisma.inventory.create({
      data: {
        name: `T2 Inventory ${Date.now()}`,
        physicalLocation: "T2 Storage",
        quantityOnHand: 10,
        departmentId: SEED.T2_DEPT_ID,
        categoryId: category!.id,
        createdById: SEED.T2_MANAGER_ID,
        tenantId: SEED.TENANT2_ID,
      },
    });
    t2InventoryId = t2Inventory.id;
    cleanupFns.push(() =>
      unscopedPrisma.inventory.delete({ where: { id: t2InventoryId } }),
    );
  });

  it("should not find T2 inventory when querying as T1", async () => {
    const result = await runWithTenant(tenant1, async () =>
      prisma.inventory.findFirst({ where: { id: t2InventoryId } }),
    );
    expect(result).toBeNull();
  });

  it("should find T2 inventory when querying as T2", async () => {
    const result = await runWithTenant(tenant2, async () =>
      prisma.inventory.findFirst({ where: { id: t2InventoryId } }),
    );
    expect(result).not.toBeNull();
    expect(result!.id).toBe(t2InventoryId);
  });

  it("should scope findMany by tenant", async () => {
    const t1Inventory = await runWithTenant(tenant1, async () =>
      prisma.inventory.findMany(),
    );
    const t2Inventory = await runWithTenant(tenant2, async () =>
      prisma.inventory.findMany(),
    );

    expect(t1Inventory.length).toBeGreaterThan(0);
    expect(t2Inventory.length).toBeGreaterThan(0);
    expect(t1Inventory.every((i) => i.tenantId === SEED.TENANT_ID)).toBe(true);
    expect(t2Inventory.every((i) => i.tenantId === SEED.TENANT2_ID)).toBe(true);
  });

  it("should scope count by tenant", async () => {
    const t1Count = await runWithTenant(tenant1, async () =>
      prisma.inventory.count(),
    );
    const t2Count = await runWithTenant(tenant2, async () =>
      prisma.inventory.count(),
    );
    const totalCount = await unscopedPrisma.inventory.count();

    expect(t1Count).toBeGreaterThan(0);
    expect(t2Count).toBeGreaterThan(0);
    expect(t1Count + t2Count).toBe(totalCount);
  });

  it("should prevent cross-tenant update", async () => {
    await expect(
      runWithTenant(tenant1, async () =>
        prisma.inventory.update({
          where: { id: t2InventoryId },
          data: { name: "HACKED" },
        }),
      ),
    ).rejects.toThrow();

    const inventory = await unscopedPrisma.inventory.findFirst({
      where: { id: t2InventoryId },
    });
    expect(inventory!.name).not.toBe("HACKED");
  });
});

describe("Tenant scoping — InventorySupplier", () => {
  let t2SupplierId: string;

  beforeAll(async () => {
    const t2Supplier = await unscopedPrisma.inventorySupplier.create({
      data: {
        name: `T2 Supplier ${Date.now()}`,
        tenantId: SEED.TENANT2_ID,
      },
    });
    t2SupplierId = t2Supplier.id;
    cleanupFns.push(() =>
      unscopedPrisma.inventorySupplier.delete({ where: { id: t2SupplierId } }),
    );
  });

  it("should scope findMany by tenant", async () => {
    const t1Suppliers = await runWithTenant(tenant1, async () =>
      prisma.inventorySupplier.findMany(),
    );
    const t2Suppliers = await runWithTenant(tenant2, async () =>
      prisma.inventorySupplier.findMany(),
    );

    expect(t1Suppliers.length).toBeGreaterThan(0);
    expect(t2Suppliers.length).toBeGreaterThan(0);
    expect(t1Suppliers.every((s) => s.tenantId === SEED.TENANT_ID)).toBe(true);
    expect(t2Suppliers.every((s) => s.tenantId === SEED.TENANT2_ID)).toBe(true);
  });

  it("should not find T2 supplier when querying as T1", async () => {
    const result = await runWithTenant(tenant1, async () =>
      prisma.inventorySupplier.findFirst({ where: { id: t2SupplierId } }),
    );
    expect(result).toBeNull();
  });
});
