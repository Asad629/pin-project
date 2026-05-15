import { MEDIA_DOMAIN } from "@/config/storage";
import {
  syncBroadcastChannel,
  syncDepartmentChat,
  syncIncidentChat,
  syncPinChat,
  toStreamUserData,
  upsertStreamUser,
} from "@/features/chat/streamClient";
import { invalidateUserCache as invalidateStreamUserCache } from "@/features/chat/streamUserCache";
import { buildAuditData } from "@/lib/audit/buildAuditData";
import type { AuditActor } from "@/lib/auditLog";
import { createAuditLog } from "@/lib/auditLog";
import { log } from "@/middleware/logger";
import {
  assertTenantRecordExists,
  assertTenantRecordsExist,
} from "@/utils/security";
import Boom from "@hapi/boom";
import type { UpdateUserRequest, UserListQuery } from "@pin/contracts/users";
import prisma from "@pin/database";
import { formatUserResponse } from "../user-utils";

const userWithDepartments = {
  departments: true,
  role: true,
} as const;

type ListUsersParams = UserListQuery;

export async function listUsers(params?: Partial<ListUsersParams>) {
  const { q, limit, offset, departmentIds, roleId } = params ?? {};

  const where: any = { deletedAt: null };

  const words = q?.trim().split(/\s+/).filter(Boolean) ?? [];
  if (words.length > 0) {
    where.AND = words.map((word) => ({
      OR: [
        { firstName: { contains: word, mode: "insensitive" } },
        { lastName: { contains: word, mode: "insensitive" } },
        { email: { contains: word, mode: "insensitive" } },
      ],
    }));
  }

  if (departmentIds?.length) {
    where.departments = {
      some: { id: { in: departmentIds } },
    };
  }

  if (roleId) {
    where.roleId = roleId;
  }

  const isPaginated = limit !== undefined;

  const [users, totalCount] = await Promise.all([
    prisma.user.findMany({
      where,
      include: userWithDepartments,
      orderBy: { createdAt: "desc" },
      ...(isPaginated && { take: limit, skip: offset ?? 0 }),
    }),
    isPaginated ? prisma.user.count({ where }) : Promise.resolve(undefined),
  ]);

  return {
    data: users.map(formatUserResponse),
    ...(totalCount !== undefined && { meta: { totalCount } }),
  };
}

export async function searchUsers(query: string, limit: number) {
  const users = await prisma.user.findMany({
    where: {
      deletedAt: null,
      OR: [
        { firstName: { contains: query, mode: "insensitive" } },
        { lastName: { contains: query, mode: "insensitive" } },
        { email: { contains: query, mode: "insensitive" } },
      ],
    },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      profilePicture: true,
      departments: {
        select: {
          id: true,
          name: true,
          color: true,
        },
      },
    },
    take: limit,
    orderBy: [{ lastName: "asc" }, { firstName: "asc" }],
  });

  return { data: users };
}

export async function getUserById(id: string) {
  const [user, createdPinsCount, assignedPinsCount, mediaCount] =
    await Promise.all([
      prisma.user.findFirst({
        where: { id, deletedAt: null },
        include: userWithDepartments,
      }),
      prisma.pin.count({
        where: { reportedById: id, deletedAt: null },
      }),
      prisma.pin.count({
        where: { assigneeId: id, deletedAt: null },
      }),
      prisma.media.count({
        where: { uploadedById: id },
      }),
    ]);

  if (!user) {
    throw Boom.notFound("User not found");
  }

  const formattedUser = formatUserResponse(user);

  return {
    data: {
      ...formattedUser,
      createdPinsCount,
      assignedPinsCount,
      mediaCount,
    },
  };
}

type UpdateUserInput = UpdateUserRequest;

export async function updateUser(
  id: string,
  input: UpdateUserInput,
  requestingUser: { id: string; permissions?: string[] },
  actor: AuditActor,
) {
  const { departmentIds, profilePicture, ...restData } = input;
  const profilePictureUrl =
    profilePicture && !profilePicture.startsWith("http")
      ? `https://${MEDIA_DOMAIN}/${profilePicture}`
      : profilePicture;
  const updateData = {
    ...restData,
    ...(profilePicture !== undefined && { profilePicture: profilePictureUrl }),
  };

  const canManageUsers =
    requestingUser.permissions?.includes("users.write") ?? false;

  if (restData.roleId !== undefined && !canManageUsers) {
    throw Boom.forbidden("Insufficient permissions to modify user role");
  }

  if (departmentIds !== undefined && !canManageUsers) {
    throw Boom.forbidden("Insufficient permissions to modify user departments");
  }

  if (restData.roleId !== undefined) {
    await assertTenantRecordExists("role", restData.roleId, "role");
  }

  if (departmentIds !== undefined) {
    await assertTenantRecordsExist("department", departmentIds, "departments");
  }

  const previousUser = await prisma.user.findFirst({
    where: { id },
    select: {
      firstName: true,
      lastName: true,
      email: true,
      phone: true,
      profilePicture: true,
      roleId: true,
      doNotDisturb: true,
      dndScheduleEnabled: true,
      dndScheduleStart: true,
      dndScheduleEnd: true,
      dndScheduleDays: true,
      departments: { select: { id: true } },
    },
  });
  const oldDeptIds = new Set(previousUser?.departments.map((d) => d.id) || []);

  const updatedUser = await prisma.user.update({
    where: { id },
    data: {
      ...updateData,
      ...(departmentIds !== undefined && {
        departments: {
          set: departmentIds.map((departmentId) => ({ id: departmentId })),
        },
      }),
    },
    include: userWithDepartments,
  });

  if (!updatedUser) {
    throw Boom.notFound("User not found");
  }

  try {
    await invalidateStreamUserCache(updatedUser.id);
    await upsertStreamUser(toStreamUserData(updatedUser));
  } catch (error) {
    log.error({ err: error }, "Failed to sync user to Stream");
  }

  const newDeptIds = new Set(updatedUser.departments.map((d) => d.id));
  syncDepartmentChatsAfterUpdate(newDeptIds, oldDeptIds);

  if (previousUser?.roleId !== updatedUser.roleId) {
    syncBroadcastChannel().catch((err) =>
      log.error({ err }, "Failed to sync broadcast channel"),
    );
  }

  const isSelfUpdate = requestingUser.id === id;
  if (
    !isSelfUpdate ||
    departmentIds !== undefined ||
    restData.roleId !== undefined
  ) {
    createAuditLog({
      actor,
      action: "user.update",
      resource: "user",
      resourceId: id,
      resourceName: `${updatedUser.firstName} ${updatedUser.lastName}`,
      data: buildAuditData(
        {
          ...restData,
          ...(departmentIds !== undefined && {
            departmentIds: [...departmentIds].sort(),
          }),
        } as unknown as Record<string, unknown>,
        previousUser
          ? ({
              ...previousUser,
              departmentIds: previousUser.departments.map((d) => d.id).sort(),
            } as unknown as Record<string, unknown>)
          : undefined,
      ),
    }).catch((err) => log.error({ err }, "Failed to create audit log"));
  }

  return {
    data: formatUserResponse(updatedUser),
  };
}

function syncDepartmentChatsAfterUpdate(
  newDeptIds: Set<string>,
  oldDeptIds: Set<string>,
) {
  const allDeptIds = new Set([...newDeptIds, ...oldDeptIds]);
  const deptSyncPromises = [...allDeptIds].map((deptId) =>
    syncDepartmentChat(deptId),
  );
  Promise.allSettled(deptSyncPromises).catch((err) =>
    log.error({ err }, "Failed to sync department chats"),
  );
}

export async function deleteUser(id: string, actor: AuditActor) {
  const userBefore = await prisma.user.findFirst({
    where: { id },
    select: {
      firstName: true,
      lastName: true,
      email: true,
      departments: { select: { id: true } },
      followedPins: { select: { id: true } },
      followedIncidents: { select: { id: true } },
    },
  });

  const soleFollowerProjects = await prisma.project.findMany({
    where: {
      deletedAt: null,
      followers: { some: { id } },
      AND: { followers: { every: { id } } },
    },
    select: { id: true, title: true },
  });

  if (soleFollowerProjects.length > 0) {
    throw Boom.conflict(
      "Cannot delete user: they are the only follower on one or more projects. Add another follower to each project before deleting.",
      { projects: soleFollowerProjects },
    );
  }

  await prisma.$transaction(async (tx) => {
    const user = await tx.user.findFirst({
      where: { id },
      select: { email: true },
    });

    if (!user) {
      throw Boom.notFound("User not found");
    }

    const deletedEmail = `${user.email}_deleted_${Date.now()}`;

    await tx.user.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        email: deletedEmail,
        departments: { set: [] },
        followedPins: { set: [] },
        followedIncidents: { set: [] },
      },
    });

    await tx.pin.updateMany({
      where: { assigneeId: id },
      data: { assigneeId: null },
    });
  });

  createAuditLog({
    actor,
    action: "user.delete",
    resource: "user",
    resourceId: id,
    resourceName: userBefore
      ? `${userBefore.firstName} ${userBefore.lastName}`
      : undefined,
    data: userBefore
      ? {
          firstName: userBefore.firstName,
          lastName: userBefore.lastName,
          email: userBefore.email,
        }
      : undefined,
  }).catch((err) => log.error({ err }, "Failed to create audit log"));

  if (userBefore) {
    const deptIds = userBefore.departments.map((d) => d.id);
    const uniqueDeptIds = [...new Set(deptIds)];
    Promise.allSettled(
      uniqueDeptIds.map((deptId) => syncDepartmentChat(deptId)),
    ).catch((err) =>
      log.error({ err }, "Failed to sync department chats on delete"),
    );
  }

  const reportedPins = await prisma.pin.findMany({
    where: { deletedAt: null, reportedById: id },
    select: { id: true },
  });
  const followedPinIds = userBefore?.followedPins?.map((p) => p.id) ?? [];
  const allPinIds = [
    ...new Set([...reportedPins.map((p) => p.id), ...followedPinIds]),
  ];
  if (allPinIds.length > 0) {
    Promise.allSettled(allPinIds.map((pinId) => syncPinChat(pinId))).catch(
      (err) => log.error({ err }, "Failed to sync pin chats on delete"),
    );
  }

  const followedIncidentIds =
    userBefore?.followedIncidents?.map((i) => i.id) ?? [];
  if (followedIncidentIds.length > 0) {
    Promise.allSettled(
      followedIncidentIds.map((incidentId) => syncIncidentChat(incidentId)),
    ).catch((err) =>
      log.error({ err }, "Failed to sync incident chats on delete"),
    );
  }

  syncBroadcastChannel().catch((err) =>
    log.error({ err }, "Failed to sync broadcast channel on delete"),
  );
}
