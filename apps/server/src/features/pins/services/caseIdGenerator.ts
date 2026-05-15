import { getTenantId } from "@/lib/tenantContext";
import prisma from "@pin/database";

export async function generateCaseId(): Promise<string> {
  const tenantId = getTenantId();
  const year = new Date().getFullYear();

  const record = await prisma.$transaction(async (tx) => {
    return tx.caseIdCounter.upsert({
      where: { tenantId_year: { tenantId, year } },
      create: { tenantId, year, counter: 1 },
      update: { counter: { increment: 1 } },
    });
  });

  const paddedNumber = record.counter.toString().padStart(8, "0");
  return `INC-${year}-${paddedNumber.slice(0, 4)}-${paddedNumber.slice(4)}`;
}
