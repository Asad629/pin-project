import { runWithTenant } from "@/lib/tenantContext";
import { log } from "@/middleware/logger";
import prisma from "@pin/database";

export const forEachTenant = async <T = unknown>(
  operationName: string,
  operation: () => Promise<T>,
): Promise<T[]> => {
  const tenants = await prisma.tenant.findMany({
    where: { active: true },
  });

  const results: T[] = [];

  for (const tenant of tenants) {
    try {
      const result = await runWithTenant(tenant, () => operation());
      results.push(result);
      log.info(
        { operationName, tenantId: tenant.id },
        "Tenant operation completed",
      );
    } catch (error: any) {
      log.error(
        { operationName, tenantId: tenant.id, error: error.message },
        "Tenant operation failed",
      );
    }
  }

  return results;
};
