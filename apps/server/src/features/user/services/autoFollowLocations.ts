import type { AuditActor } from "@/lib/auditLog";
import { createAuditLog } from "@/lib/auditLog";
import { getTenantId } from "@/lib/tenantContext";
import { getFullName } from "@/utils/name";
import Boom from "@hapi/boom";
import prisma from "@pin/database";

export async function listAutoFollowLocationsForUser(userId: string) {
  const user = await prisma.user.findFirst({
    where: { id: userId, deletedAt: null },
    select: { id: true },
  });

  if (!user) {
    throw Boom.notFound("User not found");
  }

  const rows = await prisma.userAutoFollowLocation.findMany({
    where: { userId },
    include: {
      location: {
        select: {
          id: true,
          name: true,
          building: true,
        },
      },
    },
    orderBy: { location: { name: "asc" } },
  });

  return { data: rows.map((row) => row.location) };
}

export async function setAutoFollowLocationsForUser(
  userId: string,
  locationIds: string[],
  actor: AuditActor,
) {
  const user = await prisma.user.findFirst({
    where: { id: userId, deletedAt: null },
    select: { id: true, firstName: true, lastName: true },
  });

  if (!user) {
    throw Boom.notFound("User not found");
  }

  const uniqueIds = Array.from(new Set(locationIds));

  if (uniqueIds.length > 0) {
    const validLocations = await prisma.locations.findMany({
      where: { id: { in: uniqueIds }, deletedAt: null },
      select: { id: true },
    });

    if (validLocations.length !== uniqueIds.length) {
      throw Boom.badRequest("One or more locations do not exist");
    }
  }

  const tenantId = getTenantId();

  await prisma.$transaction([
    prisma.userAutoFollowLocation.deleteMany({ where: { userId } }),
    prisma.userAutoFollowLocation.createMany({
      data: uniqueIds.map((locationId) => ({ userId, locationId, tenantId })),
    }),
  ]);

  await createAuditLog({
    actor,
    action: "user_auto_follow_locations.update",
    resource: "user",
    resourceId: userId,
    resourceName: getFullName(user),
    data: { locationIds: uniqueIds },
  });

  return listAutoFollowLocationsForUser(userId);
}

export async function listAutoFollowUsersForLocation(locationId: string) {
  const location = await prisma.locations.findFirst({
    where: { id: locationId, deletedAt: null },
    select: { id: true },
  });

  if (!location) {
    throw Boom.notFound("Location not found");
  }

  const rows = await prisma.userAutoFollowLocation.findMany({
    where: { locationId, user: { deletedAt: null } },
    include: {
      user: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          profilePicture: true,
        },
      },
    },
    orderBy: [{ user: { firstName: "asc" } }, { user: { lastName: "asc" } }],
  });

  return { data: rows.map((row) => row.user) };
}

export async function setAutoFollowUsersForLocation(
  locationId: string,
  userIds: string[],
  actor: AuditActor,
) {
  const location = await prisma.locations.findFirst({
    where: { id: locationId, deletedAt: null },
    select: { id: true, name: true },
  });

  if (!location) {
    throw Boom.notFound("Location not found");
  }

  const uniqueIds = Array.from(new Set(userIds));

  if (uniqueIds.length > 0) {
    const validUsers = await prisma.user.findMany({
      where: { id: { in: uniqueIds }, deletedAt: null },
      select: { id: true },
    });

    if (validUsers.length !== uniqueIds.length) {
      throw Boom.badRequest("One or more users do not exist");
    }
  }

  const tenantId = getTenantId();

  await prisma.$transaction([
    prisma.userAutoFollowLocation.deleteMany({ where: { locationId } }),
    prisma.userAutoFollowLocation.createMany({
      data: uniqueIds.map((userId) => ({ userId, locationId, tenantId })),
    }),
  ]);

  await createAuditLog({
    actor,
    action: "location_auto_follow_users.update",
    resource: "location",
    resourceId: locationId,
    resourceName: location.name,
    data: { userIds: uniqueIds },
  });

  return listAutoFollowUsersForLocation(locationId);
}

export async function bulkAssignAutoFollowLocations(
  userIds: string[],
  locationIds: string[],
  actor: AuditActor,
) {
  const uniqueUserIds = Array.from(new Set(userIds));
  const uniqueLocationIds = Array.from(new Set(locationIds));

  if (uniqueUserIds.length === 0 || uniqueLocationIds.length === 0) {
    return { data: { created: 0 } };
  }

  const [validUsers, validLocations] = await Promise.all([
    prisma.user.findMany({
      where: { id: { in: uniqueUserIds }, deletedAt: null },
      select: { id: true },
    }),
    prisma.locations.findMany({
      where: { id: { in: uniqueLocationIds }, deletedAt: null },
      select: { id: true },
    }),
  ]);

  if (validUsers.length !== uniqueUserIds.length) {
    throw Boom.badRequest("One or more users do not exist");
  }

  if (validLocations.length !== uniqueLocationIds.length) {
    throw Boom.badRequest("One or more locations do not exist");
  }

  const tenantId = getTenantId();

  const rows = uniqueUserIds.flatMap((userId) =>
    uniqueLocationIds.map((locationId) => ({ userId, locationId, tenantId })),
  );

  const result = await prisma.userAutoFollowLocation.createMany({
    data: rows,
    skipDuplicates: true,
  });

  await createAuditLog({
    actor,
    action: "user_auto_follow_locations.bulk_assign",
    resource: "user_auto_follow_locations",
    data: {
      userIds: uniqueUserIds,
      locationIds: uniqueLocationIds,
      created: result.count,
    },
  });

  return { data: { created: result.count } };
}
