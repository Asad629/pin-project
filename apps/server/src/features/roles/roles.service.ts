import { buildAuditData } from "@/lib/audit/buildAuditData";
import type { AuditActor } from "@/lib/auditLog";
import { createAuditLog } from "@/lib/auditLog";
import {
  BASELINE_PERMISSIONS,
  PERMISSION_ACTIONS,
} from "@/lib/rbac/permissions";
import { getTenantId } from "@/lib/tenantContext";
import Boom from "@hapi/boom";
import type {
  CreateRoleRequest,
  UpdateRoleRequest,
} from "@pin/contracts/roles";
import prisma from "@pin/database";

export async function listRoles() {
  const roles = await prisma.role.findMany({
    where: { tenantId: getTenantId() },
    include: { _count: { select: { users: true } } },
    orderBy: [{ isLocked: "desc" }, { createdAt: "asc" }],
  });

  return {
    data: roles.map((r) => ({
      ...r,
      userCount: r._count.users,
    })),
  };
}

export async function getRoleById(id: string) {
  const role = await prisma.role.findFirst({
    where: { id, tenantId: getTenantId() },
    include: { _count: { select: { users: true } } },
  });

  if (!role) throw Boom.notFound("Role not found");

  return {
    data: { ...role, userCount: role._count.users },
  };
}

export async function createRole(input: CreateRoleRequest, actor: AuditActor) {
  validatePermissions(input.permissions);

  if (input.scope === "OWN") {
    if (input.defaultOwnership === "team") input.defaultOwnership = "assigned";
    input.notifyDepartmentPins = false;
  }

  const existing = await prisma.role.findFirst({
    where: { tenantId: getTenantId(), name: input.name },
  });
  if (existing) throw Boom.conflict("A role with this name already exists");

  const finalPermissions = [
    ...new Set([...input.permissions, ...BASELINE_PERMISSIONS]),
  ];

  const role = await prisma.role.create({
    data: {
      name: input.name,
      description: input.description,
      permissions: finalPermissions,
      scope: input.scope,
      defaultOwnership:
        input.defaultOwnership ?? (input.scope === "OWN" ? "assigned" : "team"),
      notifyDepartmentPins: input.notifyDepartmentPins ?? false,
      tenantId: getTenantId(),
    },
  });

  await createAuditLog({
    actor,
    action: "role.create",
    resource: "role",
    resourceId: role.id,
    resourceName: role.name,
    data: {
      name: role.name,
      description: role.description,
      scope: role.scope,
      permissions: role.permissions,
      defaultOwnership: role.defaultOwnership,
      notifyDepartmentPins: role.notifyDepartmentPins,
    },
  });

  return { data: role };
}

export async function updateRole(
  id: string,
  input: UpdateRoleRequest,
  actor: AuditActor,
) {
  const role = await prisma.role.findFirst({
    where: { id, tenantId: getTenantId() },
  });

  if (!role) throw Boom.notFound("Role not found");
  if (role.isLocked) throw Boom.forbidden("This role cannot be modified");

  if (input.permissions) validatePermissions(input.permissions);

  const effectiveScope = input.scope ?? role.scope;
  if (effectiveScope === "OWN") {
    const ownership = input.defaultOwnership ?? role.defaultOwnership;
    if (ownership === "team") input.defaultOwnership = "assigned";
    input.notifyDepartmentPins = false;
  }

  if (input.name && input.name !== role.name) {
    const duplicate = await prisma.role.findFirst({
      where: { tenantId: getTenantId(), name: input.name },
    });
    if (duplicate) throw Boom.conflict("A role with this name already exists");
  }

  const updated = await prisma.role.update({
    where: { id },
    data: {
      ...(input.name !== undefined && { name: input.name }),
      ...(input.description !== undefined && {
        description: input.description,
      }),
      ...(input.permissions !== undefined && {
        permissions: [
          ...new Set([...input.permissions, ...BASELINE_PERMISSIONS]),
        ],
      }),
      ...(input.scope !== undefined && { scope: input.scope }),
      ...(input.defaultOwnership !== undefined && {
        defaultOwnership: input.defaultOwnership,
      }),
      ...(input.notifyDepartmentPins !== undefined && {
        notifyDepartmentPins: input.notifyDepartmentPins,
      }),
    },
  });

  await createAuditLog({
    actor,
    action: "role.update",
    resource: "role",
    resourceId: updated.id,
    resourceName: updated.name,
    data: buildAuditData(
      input as Record<string, unknown>,
      role as unknown as Record<string, unknown>,
    ),
  });

  return { data: updated };
}

export async function deleteRole(id: string, actor: AuditActor) {
  const role = await prisma.role.findFirst({
    where: { id, tenantId: getTenantId() },
    include: { _count: { select: { users: true } } },
  });

  if (!role) throw Boom.notFound("Role not found");
  if (role.isLocked) throw Boom.forbidden("This role cannot be deleted");
  if (role._count.users > 0) {
    throw Boom.conflict(
      `Cannot delete role with ${role._count.users} assigned users. Reassign them first.`,
    );
  }

  await prisma.role.update({
    where: { id },
    data: { deletedAt: new Date() },
  });

  await createAuditLog({
    actor,
    action: "role.delete",
    resource: "role",
    resourceId: id,
    resourceName: role.name,
    data: { name: role.name, scope: role.scope },
  });
}

function validatePermissions(permissions: string[]) {
  const valid = new Set(PERMISSION_ACTIONS as readonly string[]);
  const invalid = permissions.filter((p) => !valid.has(p));
  if (invalid.length > 0) {
    throw Boom.badRequest(`Invalid permissions: ${invalid.join(", ")}`);
  }
}
