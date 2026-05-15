import {
  deleteDepartmentChannel,
  syncDepartmentChat,
} from "@/features/chat/streamClient";
import { uploadSvg } from "@/features/media/media-utils";
import { buildAuditData } from "@/lib/audit/buildAuditData";
import type { AuditActor } from "@/lib/auditLog";
import { createAuditLog } from "@/lib/auditLog";
import { log } from "@/middleware/logger";
import Boom from "@hapi/boom";
import type { DepartmentListQuery } from "@pin/contracts/departments";
import prisma from "@pin/database";
import type { Prisma } from "@pin/database/generated/client";

export async function listDepartments(query?: DepartmentListQuery) {
  const where: Prisma.DepartmentWhereInput | undefined = query?.q
    ? { name: { contains: query.q, mode: "insensitive" } }
    : undefined;

  const args: Prisma.DepartmentFindManyArgs = {
    where,
    include: {
      users: {
        include: { role: true },
        where: { deletedAt: null },
      },
    },
    orderBy: { name: "asc" },
  };

  if (query) {
    args.take = query.limit;
    args.skip = query.offset;
  }

  const data = await prisma.department.findMany(args);

  if (query) {
    const totalCount = await prisma.department.count({ where });
    return { data, meta: { totalCount } };
  }

  return { data };
}

export async function getDepartmentById(id: string) {
  const department = await prisma.department.findFirst({
    where: { id },
    include: {
      users: {
        include: { role: true },
        where: { deletedAt: null },
      },
      _count: {
        select: { pins: true, equipment: true },
      },
    },
  });

  if (!department) {
    throw Boom.notFound("Department not found");
  }

  const { _count, ...rest } = department;
  return {
    data: {
      ...rest,
      pinsCount: _count.pins,
      equipmentCount: _count.equipment,
    },
  };
}

export async function getDepartmentEquipment(
  id: string,
  limit: number,
  offset: number,
) {
  const department = await prisma.department.findFirst({
    where: { id },
    select: { id: true },
  });

  if (!department) {
    throw Boom.notFound("Department not found");
  }

  const [equipment, totalCount] = await Promise.all([
    prisma.equipment.findMany({
      where: { departments: { some: { id } } },
      include: {
        equipmentType: true,
        manufacturer: true,
        location: true,
        departments: true,
      },
      orderBy: { createdAt: "desc" },
      take: limit,
      skip: offset,
    }),
    prisma.equipment.count({
      where: { departments: { some: { id } } },
    }),
  ]);

  return { data: equipment, meta: { totalCount } };
}

type SvgIconInput = {
  name: string;
  type: string;
  base64Data: string;
  sizeBytes: number;
}[];

export async function createDepartment(
  input: Prisma.DepartmentCreateInput & { svgIcon?: SvgIconInput },
  actor: AuditActor,
) {
  const { svgIcon, ...departmentData } = input;

  const existing = await prisma.department.findFirst({
    where: { name: departmentData.name },
  });

  if (existing) {
    throw Boom.conflict("A team with this name already exists");
  }

  if (svgIcon) {
    const iconUrl = await uploadSvg(svgIcon);
    if (iconUrl) {
      departmentData.icon = iconUrl;
    }
  }

  const newDepartment = await prisma.department.create({
    data: departmentData,
  });

  await createAuditLog({
    actor,
    action: "department.create",
    resource: "department",
    resourceId: newDepartment.id,
    resourceName: newDepartment.name,
    data: {
      name: newDepartment.name,
      color: newDepartment.color,
      icon: newDepartment.icon,
    },
  });

  syncDepartmentChat(newDepartment.id).catch((err) =>
    log.error({ err }, "Failed to sync department chat"),
  );

  return { data: newDepartment };
}

export async function updateDepartment(
  id: string,
  input: Prisma.DepartmentUpdateInput & { svgIcon?: SvgIconInput },
  actor: AuditActor,
) {
  const { svgIcon, ...departmentData } = input;

  const previous = await prisma.department.findFirstOrThrow({
    where: { id },
    select: { name: true, color: true, icon: true },
  });

  if (svgIcon) {
    const iconUrl = await uploadSvg(svgIcon);
    if (iconUrl) {
      departmentData.icon = iconUrl;
    }
  }

  const department = await prisma.department.update({
    where: { id },
    data: departmentData,
  });

  await createAuditLog({
    actor,
    action: "department.update",
    resource: "department",
    resourceId: department.id,
    resourceName: department.name,
    data: buildAuditData(
      departmentData as unknown as Record<string, unknown>,
      previous as unknown as Record<string, unknown>,
    ),
  });

  syncDepartmentChat(id).catch((err) =>
    log.error({ err }, "Failed to sync department chat"),
  );

  return { data: department };
}

export async function deleteDepartment(id: string, actor: AuditActor) {
  const department = await prisma.department.findFirstOrThrow({
    where: { id },
    select: { id: true, name: true },
  });
  const inventoryCount = await prisma.inventory.count({
    where: { departmentId: id },
  });
  if (inventoryCount > 0) {
    throw Boom.conflict(
      `Cannot delete team with ${inventoryCount} inventory item(s). Reassign them first.`,
    );
  }

  const deletedAt = new Date();

  await prisma.$transaction(async (tx) => {
    await tx.pin.updateMany({
      where: { departmentId: id },
      data: { deletedAt },
    });
    await tx.department.update({
      where: { id },
      data: { equipment: { set: [] } },
    });
    await tx.pinRecurrence.updateMany({
      where: { departmentId: id },
      data: { departmentId: null },
    });
    await tx.department.update({
      where: { id },
      data: {
        deletedAt,
        users: { set: [] },
      },
    });
  });

  await createAuditLog({
    actor,
    action: "department.delete",
    resource: "department",
    resourceId: department.id,
    resourceName: department.name,
    data: { name: department.name },
  });

  deleteDepartmentChannel(id).catch((err) =>
    log.error({ err }, "Failed to delete department channel"),
  );
}
