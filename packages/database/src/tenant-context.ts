import { AsyncLocalStorage } from "node:async_hooks";
import type { Tenant } from "../generated/client.js";

export const tenantStore = new AsyncLocalStorage<{
  tenantId: string;
  tenant: Tenant;
}>();

export function runWithTenant<T>(tenant: Tenant, fn: () => T): T {
  return tenantStore.run({ tenantId: tenant.id, tenant }, fn);
}

function requireStore() {
  const store = tenantStore.getStore();
  if (!store)
    throw new Error("No tenant context — are you inside runWithTenant()?");
  return store;
}

export function getTenant(): Tenant {
  return requireStore().tenant;
}

export function getTenantId(): string {
  return requireStore().tenantId;
}
