import {
  buildVisibility,
  type FilterContext,
} from "@/features/pins/services/pinFilterBuilder";
import { buildAuditData } from "@/lib/audit/buildAuditData";
import type { AuditActor } from "@/lib/auditLog";
import { createAuditLog } from "@/lib/auditLog";
import { getTenantId } from "@/lib/tenantContext";
import { mediaWithUploader } from "@/utils/commonIncludes";
import Boom from "@hapi/boom";
import prisma from "@pin/database";
import type { LocationFiltersParams } from "../types/locationFilters";
import { buildWhereClause } from "./locationFilterBuilder";

const locationWithCountsInclude = {
  emergencyContacts: { where: { deletedAt: null } },
  _count: {
    select: {
      equipment: true,
      pins: {
        where: {
          deletedAt: null,
          completion: null,
          status: { not: "CANCELLED" as const },
        },
      },
    },
  },
};

function formatLocationsWithCounts(
  locations: { _count: { pins: number; equipment: number } }[],
) {
  return locations.map(({ _count, ...loc }) => ({
    ...loc,
    pinsCount: _count.pins,
    equipmentCount: _count.equipment,
  }));
}

export async function getLocationFilters() {
  const locations = await prisma.locations.findMany({
    where: { deletedAt: null },
    select: { building: true, levelIds: true },
  });

  const buildings = [
    ...new Set(locations.map((l) => l.building).filter(Boolean)),
  ] as string[];
  const levels = [...new Set(locations.flatMap((l) => l.levelIds || []))];

  return {
    data: { buildings: buildings.sort(), levels: levels.sort() },
  };
}

export async function listLocations(
  filters: LocationFiltersParams,
  limit: number,
  offset: number,
) {
  const where = buildWhereClause(filters);

  const [locations, totalCount] = await prisma.$transaction([
    prisma.locations.findMany({
      where,
      include: locationWithCountsInclude,
      orderBy: { name: "asc" },
      take: limit,
      skip: offset,
    }),
    prisma.locations.count({ where }),
  ]);

  return {
    data: formatLocationsWithCounts(locations),
    meta: { totalCount },
  };
}

export async function searchLocations(
  query: string,
  limit: number,
  offset: number,
) {
  const where = {
    deletedAt: null,
    OR: [
      { name: { contains: query.trim(), mode: "insensitive" as const } },
      { building: { contains: query.trim(), mode: "insensitive" as const } },
    ],
  };

  const [locations, totalCount] = await prisma.$transaction([
    prisma.locations.findMany({
      where,
      include: locationWithCountsInclude,
      orderBy: { name: "asc" },
      take: limit,
      skip: offset,
    }),
    prisma.locations.count({ where }),
  ]);

  return {
    data: formatLocationsWithCounts(locations),
    meta: { totalCount },
  };
}

export async function getLocationById(locationId: string, ctx?: FilterContext) {
  const isMappedinId = locationId.startsWith("el_");

  const location = await prisma.locations.findFirst({
    where: isMappedinId
      ? { mappedinLocationId: locationId, deletedAt: null }
      : { id: locationId, deletedAt: null },
    include: {
      media: mediaWithUploader,
      emergencyContacts: { where: { deletedAt: null } },
    },
  });

  if (!location) {
    throw Boom.notFound("Location not found");
  }

  const pinWhere = {
    locationId: location.id,
    deletedAt: null,
    completion: null,
    status: { not: "CANCELLED" as const },
  };

  const [pinsCount, equipmentCount] = await Promise.all([
    prisma.pin.count({
      where: ctx ? { AND: [pinWhere, buildVisibility(ctx)] } : pinWhere,
    }),
    prisma.equipment.count({
      where: { locationId: location.id },
    }),
  ]);

  return { data: { ...location, pinsCount, equipmentCount } };
}

interface CreateLocationInput {
  name: string;
  mappedinLocationId: string;
  levelIds: string[];
  building?: string;
}

export async function createLocation(
  input: CreateLocationInput,
  actor: AuditActor,
) {
  const existingLocation = await prisma.locations.findFirst({
    where: {
      OR: [
        { name: { equals: input.name, mode: "insensitive" } },
        { mappedinLocationId: input.mappedinLocationId },
      ],
    },
  });

  if (existingLocation) {
    throw Boom.badRequest("Location already exists");
  }

  const location = await prisma.locations.create({
    data: { ...input, tenantId: getTenantId() },
    include: { emergencyContacts: { where: { deletedAt: null } } },
  });

  await createAuditLog({
    actor,
    action: "location.create",
    resource: "location",
    resourceId: location.id,
    resourceName: location.name,
    data: input as unknown as Record<string, unknown>,
  });

  return { data: location };
}

export async function updateLocation(
  locationId: string,
  updateData: Record<string, unknown>,
  actor: AuditActor,
) {
  const [location, pinsCount, equipmentCount] = await Promise.all([
    prisma.locations.update({
      where: { id: locationId },
      data: updateData,
      include: {
        media: mediaWithUploader,
        emergencyContacts: { where: { deletedAt: null } },
      },
    }),
    prisma.pin.count({
      where: {
        locationId,
        deletedAt: null,
        completion: null,
        status: { not: "CANCELLED" },
      },
    }),
    prisma.equipment.count({
      where: { locationId },
    }),
  ]);

  await createAuditLog({
    actor,
    action: "location.update",
    resource: "location",
    resourceId: locationId,
    resourceName: location.name,
    data: buildAuditData(updateData),
  });

  return { data: { ...location, pinsCount, equipmentCount } };
}

export async function getLocationEquipment(
  locationId: string,
  limit: number,
  offset: number,
) {
  const location = await prisma.locations.findFirst({
    where: {
      OR: [{ id: locationId }, { mappedinLocationId: locationId }],
      deletedAt: null,
    },
    select: { id: true },
  });

  if (!location) {
    throw Boom.notFound("Location not found");
  }

  const [equipment, totalCount] = await Promise.all([
    prisma.equipment.findMany({
      where: { locationId: location.id },
      include: {
        equipmentType: true,
        manufacturer: true,
        departments: true,
        location: true,
      },
      orderBy: { createdAt: "desc" },
      take: limit,
      skip: offset,
    }),
    prisma.equipment.count({
      where: { locationId: location.id },
    }),
  ]);

  return { data: equipment, meta: { totalCount } };
}
