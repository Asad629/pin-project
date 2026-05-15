import { log } from "@/middleware/logger";
import { unscopedPrisma } from "@pin/database";

export async function removeStaleToken(token: string): Promise<void> {
  try {
    await unscopedPrisma.pushToken.deleteMany({ where: { token } });
    log.info({ token: token.slice(0, 20) }, "Removed stale push token");
  } catch (err) {
    log.error({ err }, "Failed to remove stale push token");
  }
}
