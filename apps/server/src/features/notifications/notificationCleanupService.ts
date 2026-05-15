import prisma from "@pin/database";

const RETENTION_DAYS = 30;

export async function cleanupTenantNotifications(): Promise<number> {
  const cutoffDate = new Date(
    Date.now() - RETENTION_DAYS * 24 * 60 * 60 * 1000,
  );

  const result = await prisma.notification.deleteMany({
    where: { createdAt: { lt: cutoffDate } },
  });

  return result.count;
}
