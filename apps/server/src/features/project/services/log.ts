import { log } from "@/middleware/logger";
import prisma from "@pin/database";
import { ProjectAction } from "@pin/database/generated/enums";

type Tx = Parameters<Parameters<typeof prisma.$transaction>[0]>[0];

export const createProjectLog = async (
  tx: Tx,
  data: {
    action: ProjectAction;
    projectId: string;
    tenantId: string;
    performedById?: string | null;
    updatedFieldName?: string;
    oldValue?: string;
    newValue?: string;
    isSystemAction?: boolean;
  },
) => {
  try {
    return await tx.projectLog.create({
      data: {
        ...data,
        isSystemAction: data.isSystemAction ?? false,
      },
    });
  } catch (e) {
    log.error({ err: e }, "Error creating project log");
    throw e;
  }
};
