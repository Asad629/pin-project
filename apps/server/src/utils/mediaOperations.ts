import prisma from "@pin/database";
import { z } from "zod";
import { assertTenantRecordsExist } from "./security";

export const mediaOperationSchema = z.object({
  operation: z.enum(["add", "remove"]),
  mediaIds: z.array(z.string()).min(1),
});

type MediaModel = "equipment" | "inventory" | "locations";

export async function updateMediaRelation(
  model: MediaModel,
  entityId: string,
  operation: "add" | "remove",
  mediaIds: string[],
): Promise<void> {
  await assertTenantRecordsExist("media", mediaIds, "media");

  const mediaUpdate =
    operation === "add"
      ? { connect: mediaIds.map((id) => ({ id })) }
      : { disconnect: mediaIds.map((id) => ({ id })) };

  await (prisma[model] as any).update({
    where: { id: entityId },
    data: { media: mediaUpdate },
  });
}
