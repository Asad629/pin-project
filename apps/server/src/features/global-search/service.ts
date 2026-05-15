import { buildIncidentVisibility } from "@/features/incidents/services/incidentFilterBuilder";
import { buildVisibility } from "@/features/pins/services/pinFilterBuilder";
import { buildProjectMembershipWhere } from "@/features/project/services/access";
import type { RequestContext } from "@/middleware/withAuth";
import type {
  GlobalSearchQuery,
  GlobalSearchResponse,
  GlobalSearchSection,
  GlobalSearchType,
} from "@pin/contracts/global-search";
import type { PermissionAction } from "@pin/contracts/roles";
import prisma from "@pin/database";
import type { Prisma } from "@pin/database/generated/client";

const SECTION_LABELS = {
  pin: "Pins",
  pinGroup: "Pin Groups",
  series: "Recurring Pins",
  project: "Projects",
  user: "Users",
  team: "Teams",
  location: "Locations",
  equipment: "Equipment",
  inventory: "Inventory",
  incident: "Incidents",
} satisfies Record<GlobalSearchType, string>;

const RESULT_LABELS = {
  pin: "Pin",
  pinGroup: "Group",
  series: "Recurring",
  project: "Project",
  user: "User",
  team: "Team",
  location: "Location",
  equipment: "Equipment",
  inventory: "Inventory",
  incident: "Incident",
} satisfies Record<GlobalSearchType, string>;

function textMatch(query: string) {
  return { contains: query, mode: "insensitive" as const };
}

function joinDetails(parts: Array<string | null | undefined | false>) {
  return parts.filter(Boolean).join(" / ");
}

function fullName(user?: {
  firstName?: string | null;
  lastName?: string | null;
}) {
  return [user?.firstName, user?.lastName].filter(Boolean).join(" ");
}

function humanize(value?: string | null) {
  if (!value) return undefined;
  return value
    .split("_")
    .map((part) => {
      const lower = part.toLowerCase();
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(" ");
}

function can(ctx: RequestContext, permission: PermissionAction) {
  return ctx.permissions.includes(permission);
}

function canAny(ctx: RequestContext, permissions: PermissionAction[]) {
  return permissions.some((permission) => can(ctx, permission));
}

function buildUserTextWhere(query: string): Prisma.UserWhereInput {
  const words = query.split(/\s+/).filter(Boolean);
  return {
    AND: words.map((word) => ({
      OR: [
        { firstName: textMatch(word) },
        { lastName: textMatch(word) },
        { email: textMatch(word) },
        { phone: textMatch(word) },
      ],
    })),
  };
}

function buildSeriesVisibility(
  ctx: RequestContext,
): Prisma.PinRecurrenceWhereInput {
  const personalBranches: Prisma.PinRecurrenceWhereInput[] = [
    { assigneeId: ctx.userId },
    { reportedById: ctx.userId },
    { followers: { some: { userId: ctx.userId } } },
  ];

  if (ctx.scope === "OWN") {
    return { OR: personalBranches };
  }

  const scopeBranch: Prisma.PinRecurrenceWhereInput =
    ctx.scope === "ALL"
      ? { isPrivate: false }
      : { departmentId: { in: ctx.departmentIds }, isPrivate: false };

  return { OR: [scopeBranch, ...personalBranches] };
}

async function searchPins(
  query: string,
  limit: number,
  ctx: RequestContext,
): Promise<GlobalSearchSection | null> {
  const match = textMatch(query);
  const where: Prisma.PinWhereInput = {
    AND: [
      { deletedAt: null },
      buildVisibility(ctx),
      {
        OR: [
          { title: match },
          { description: match },
          { tags: match },
          { location: { name: match } },
          { department: { name: match } },
          { equipment: { name: match } },
          { inventory: { name: match } },
          { reportedBy: { OR: [{ firstName: match }, { lastName: match }] } },
          { assignee: { OR: [{ firstName: match }, { lastName: match }] } },
        ],
      },
    ],
  };

  const [pins, totalCount] = await prisma.$transaction([
    prisma.pin.findMany({
      where,
      select: {
        id: true,
        title: true,
        status: true,
        urgent: true,
        createdAt: true,
        dueDateTime: true,
        department: { select: { name: true } },
        location: { select: { name: true } },
        assignee: { select: { firstName: true, lastName: true } },
        equipment: { select: { name: true } },
        inventory: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
      take: limit,
    }),
    prisma.pin.count({ where }),
  ]);

  if (pins.length === 0) return null;

  return {
    type: "pin",
    label: SECTION_LABELS.pin,
    totalCount,
    results: pins.map((pin) => ({
      id: pin.id,
      type: "pin",
      label: RESULT_LABELS.pin,
      title: pin.title,
      subtitle: joinDetails([
        pin.department?.name,
        pin.location?.name,
        pin.assignee ? `Assigned to ${fullName(pin.assignee)}` : undefined,
      ]),
      detail: joinDetails([
        humanize(pin.status),
        pin.urgent ? "Priority" : undefined,
      ]),
      href: `/pins/${pin.id}`,
    })),
  };
}

async function searchPinGroups(
  query: string,
  limit: number,
  ctx: RequestContext,
): Promise<GlobalSearchSection | null> {
  const match = textMatch(query);
  const visibility: Prisma.PinGroupWhereInput =
    ctx.scope === "ALL"
      ? {}
      : {
          OR: [
            { createdById: ctx.userId },
            {
              pins: {
                some: { AND: [{ deletedAt: null }, buildVisibility(ctx)] },
              },
            },
            { recurrences: { some: buildSeriesVisibility(ctx) } },
          ],
        };
  const where: Prisma.PinGroupWhereInput = {
    AND: [
      { deletedAt: null },
      visibility,
      { OR: [{ title: match }, { description: match }] },
    ],
  };

  const [groups, totalCount] = await prisma.$transaction([
    prisma.pinGroup.findMany({
      where,
      select: {
        id: true,
        title: true,
        description: true,
        lastActivityAt: true,
        _count: { select: { pins: true, recurrences: true } },
      },
      orderBy: { lastActivityAt: "desc" },
      take: limit,
    }),
    prisma.pinGroup.count({ where }),
  ]);

  if (groups.length === 0) return null;

  return {
    type: "pinGroup",
    label: SECTION_LABELS.pinGroup,
    totalCount,
    results: groups.map((group) => ({
      id: group.id,
      type: "pinGroup",
      label: RESULT_LABELS.pinGroup,
      title: group.title,
      subtitle: group.description,
      detail: joinDetails([
        `${group._count.pins} pins`,
        group._count.recurrences > 0
          ? `${group._count.recurrences} recurring`
          : undefined,
      ]),
      href: `/pins/groups/${group.id}`,
    })),
  };
}

async function searchSeries(
  query: string,
  limit: number,
  ctx: RequestContext,
): Promise<GlobalSearchSection | null> {
  const match = textMatch(query);
  const where: Prisma.PinRecurrenceWhereInput = {
    AND: [
      { deletedAt: null },
      buildSeriesVisibility(ctx),
      {
        OR: [
          { title: match },
          { description: match },
          { department: { name: match } },
          { assignee: { OR: [{ firstName: match }, { lastName: match }] } },
          { location: { name: match } },
          { equipment: { name: match } },
        ],
      },
    ],
  };

  const [series, totalCount] = await prisma.$transaction([
    prisma.pinRecurrence.findMany({
      where,
      select: {
        id: true,
        title: true,
        frequency: true,
        active: true,
        pausedAt: true,
        endDateTime: true,
        department: { select: { name: true } },
        assignee: { select: { firstName: true, lastName: true } },
        location: { select: { name: true } },
        _count: { select: { occurrences: true } },
      },
      orderBy: [{ active: "desc" }, { nextOccurrence: "asc" }],
      take: limit,
    }),
    prisma.pinRecurrence.count({ where }),
  ]);

  if (series.length === 0) return null;

  return {
    type: "series",
    label: SECTION_LABELS.series,
    totalCount,
    results: series.map((item) => ({
      id: item.id,
      type: "series",
      label: RESULT_LABELS.series,
      title: item.title || "Untitled recurring pin",
      subtitle: joinDetails([
        item.department?.name,
        item.location?.name,
        item.assignee ? `Assigned to ${fullName(item.assignee)}` : undefined,
      ]),
      detail: joinDetails([
        humanize(item.frequency),
        item.pausedAt
          ? "Paused"
          : !item.active || (item.endDateTime && item.endDateTime <= new Date())
            ? "Ended"
            : "Active",
        `${item._count.occurrences} instances`,
      ]),
      href: `/pins/series/${item.id}`,
    })),
  };
}

async function searchProjects(
  query: string,
  limit: number,
  ctx: RequestContext,
): Promise<GlobalSearchSection | null> {
  const match = textMatch(query);
  const where: Prisma.ProjectWhereInput = {
    deletedAt: null,
    ...buildProjectMembershipWhere(ctx.userId),
    OR: [{ title: match }, { description: match }],
  };

  const [projects, totalCount] = await prisma.$transaction([
    prisma.project.findMany({
      where,
      select: {
        id: true,
        title: true,
        description: true,
        status: true,
        targetDate: true,
        _count: { select: { pins: true, followers: true } },
      },
      orderBy: { updatedAt: "desc" },
      take: limit,
    }),
    prisma.project.count({ where }),
  ]);

  if (projects.length === 0) return null;

  return {
    type: "project",
    label: SECTION_LABELS.project,
    totalCount,
    results: projects.map((project) => ({
      id: project.id,
      type: "project",
      label: RESULT_LABELS.project,
      title: project.title,
      subtitle: project.description,
      detail: joinDetails([
        humanize(project.status),
        `${project._count.pins} pins`,
        `${project._count.followers} followers`,
      ]),
      href: `/projects/${project.id}`,
    })),
  };
}

async function searchUsers(
  query: string,
  limit: number,
): Promise<GlobalSearchSection | null> {
  const where: Prisma.UserWhereInput = {
    deletedAt: null,
    ...buildUserTextWhere(query),
  };

  const [users, totalCount] = await prisma.$transaction([
    prisma.user.findMany({
      where,
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        role: { select: { name: true } },
        departments: { select: { name: true }, take: 3 },
      },
      orderBy: [{ lastName: "asc" }, { firstName: "asc" }],
      take: limit,
    }),
    prisma.user.count({ where }),
  ]);

  if (users.length === 0) return null;

  return {
    type: "user",
    label: SECTION_LABELS.user,
    totalCount,
    results: users.map((user) => ({
      id: user.id,
      type: "user",
      label: RESULT_LABELS.user,
      title: fullName(user) || user.email,
      subtitle: user.email,
      detail: joinDetails([
        user.role.name,
        user.departments.map((department) => department.name).join(", "),
      ]),
      href: `/users/${user.id}`,
    })),
  };
}

async function searchTeams(
  query: string,
  limit: number,
): Promise<GlobalSearchSection | null> {
  const match = textMatch(query);
  const where: Prisma.DepartmentWhereInput = {
    deletedAt: null,
    OR: [{ name: match }, { description: match }],
  };

  const [teams, totalCount] = await prisma.$transaction([
    prisma.department.findMany({
      where,
      select: {
        id: true,
        name: true,
        description: true,
        _count: { select: { users: true, pins: true, equipment: true } },
      },
      orderBy: { name: "asc" },
      take: limit,
    }),
    prisma.department.count({ where }),
  ]);

  if (teams.length === 0) return null;

  return {
    type: "team",
    label: SECTION_LABELS.team,
    totalCount,
    results: teams.map((team) => ({
      id: team.id,
      type: "team",
      label: RESULT_LABELS.team,
      title: team.name,
      subtitle: team.description,
      detail: joinDetails([
        `${team._count.users} users`,
        `${team._count.pins} pins`,
        `${team._count.equipment} equipment`,
      ]),
      href: `/teams/${team.id}`,
    })),
  };
}

async function searchLocations(
  query: string,
  limit: number,
): Promise<GlobalSearchSection | null> {
  const match = textMatch(query);
  const where: Prisma.LocationsWhereInput = {
    deletedAt: null,
    OR: [{ name: match }, { building: match }, { tags: { has: query } }],
  };

  const [locations, totalCount] = await prisma.$transaction([
    prisma.locations.findMany({
      where,
      select: {
        id: true,
        name: true,
        building: true,
        levelIds: true,
        _count: { select: { equipment: true, pins: true, incidents: true } },
      },
      orderBy: { name: "asc" },
      take: limit,
    }),
    prisma.locations.count({ where }),
  ]);

  if (locations.length === 0) return null;

  return {
    type: "location",
    label: SECTION_LABELS.location,
    totalCount,
    results: locations.map((location) => ({
      id: location.id,
      type: "location",
      label: RESULT_LABELS.location,
      title: location.name,
      subtitle: location.building,
      detail: joinDetails([
        `${location.levelIds.length} levels`,
        `${location._count.pins} pins`,
        `${location._count.equipment} equipment`,
      ]),
      href: `/locations/${location.id}`,
    })),
  };
}

async function searchEquipment(
  query: string,
  limit: number,
): Promise<GlobalSearchSection | null> {
  const match = textMatch(query);
  const where: Prisma.EquipmentWhereInput = {
    deletedAt: null,
    OR: [
      { name: match },
      { serialNumber: match },
      { modelName: match },
      { manufacturer: { name: match } },
      { equipmentType: { name: match } },
      { departments: { some: { name: match } } },
      { location: { name: match } },
    ],
  };

  const [equipment, totalCount] = await prisma.$transaction([
    prisma.equipment.findMany({
      where,
      select: {
        id: true,
        name: true,
        condition: true,
        serialNumber: true,
        modelName: true,
        equipmentType: { select: { name: true } },
        manufacturer: { select: { name: true } },
        departments: { select: { name: true } },
        location: { select: { name: true } },
      },
      orderBy: { name: "asc" },
      take: limit,
    }),
    prisma.equipment.count({ where }),
  ]);

  if (equipment.length === 0) return null;

  return {
    type: "equipment",
    label: SECTION_LABELS.equipment,
    totalCount,
    results: equipment.map((item) => ({
      id: item.id,
      type: "equipment",
      label: RESULT_LABELS.equipment,
      title: item.name,
      subtitle: joinDetails([
        item.equipmentType.name,
        item.manufacturer?.name,
        item.location?.name,
      ]),
      detail: joinDetails([
        humanize(item.condition),
        item.serialNumber ? `Serial ${item.serialNumber}` : undefined,
        item.modelName,
      ]),
      href: `/equipment/${item.id}`,
    })),
  };
}

async function searchInventory(
  query: string,
  limit: number,
): Promise<GlobalSearchSection | null> {
  const match = textMatch(query);
  const where: Prisma.InventoryWhereInput = {
    deletedAt: null,
    OR: [
      { name: match },
      { internalId: match },
      { physicalLocation: match },
      { category: { name: match } },
      { supplier: { name: match } },
      { department: { name: match } },
      { location: { name: match } },
      { equipment: { name: match } },
      { equipment: { serialNumber: match } },
    ],
  };

  const [inventory, totalCount] = await prisma.$transaction([
    prisma.inventory.findMany({
      where,
      select: {
        id: true,
        name: true,
        internalId: true,
        quantityOnHand: true,
        unit: true,
        physicalLocation: true,
        category: { select: { name: true } },
        supplier: { select: { name: true } },
        department: { select: { name: true } },
        location: { select: { name: true } },
        equipment: { select: { name: true } },
      },
      orderBy: { name: "asc" },
      take: limit,
    }),
    prisma.inventory.count({ where }),
  ]);

  if (inventory.length === 0) return null;

  return {
    type: "inventory",
    label: SECTION_LABELS.inventory,
    totalCount,
    results: inventory.map((item) => ({
      id: item.id,
      type: "inventory",
      label: RESULT_LABELS.inventory,
      title: item.name,
      subtitle: joinDetails([
        item.category.name,
        item.department.name,
        item.location?.name || item.physicalLocation,
      ]),
      detail: joinDetails([
        `${item.quantityOnHand} ${item.unit || "on hand"}`,
        item.internalId,
        item.supplier?.name,
      ]),
      href: `/inventory/${item.id}`,
    })),
  };
}

async function searchIncidents(
  query: string,
  limit: number,
  ctx: RequestContext,
): Promise<GlobalSearchSection | null> {
  const match = textMatch(query);
  const where: Prisma.IncidentWhereInput = {
    AND: [
      { deletedAt: null },
      buildIncidentVisibility(ctx),
      {
        OR: [
          { title: match },
          { description: match },
          { caseId: match },
          { incidentSubcategory: match },
          { location: { name: match } },
          { equipment: { name: match } },
          { reportedBy: { OR: [{ firstName: match }, { lastName: match }] } },
          { assignee: { OR: [{ firstName: match }, { lastName: match }] } },
        ],
      },
    ],
  };

  const [incidents, totalCount] = await prisma.$transaction([
    prisma.incident.findMany({
      where,
      select: {
        id: true,
        title: true,
        status: true,
        caseId: true,
        incidentType: true,
        incidentSubcategory: true,
        createdAt: true,
        location: { select: { name: true } },
        assignee: { select: { firstName: true, lastName: true } },
      },
      orderBy: { createdAt: "desc" },
      take: limit,
    }),
    prisma.incident.count({ where }),
  ]);

  if (incidents.length === 0) return null;

  return {
    type: "incident",
    label: SECTION_LABELS.incident,
    totalCount,
    results: incidents.map((incident) => ({
      id: incident.id,
      type: "incident",
      label: RESULT_LABELS.incident,
      title: incident.title,
      subtitle: joinDetails([
        incident.caseId,
        humanize(incident.incidentType),
        incident.location?.name,
      ]),
      detail: joinDetails([
        humanize(incident.status),
        incident.incidentSubcategory,
        incident.assignee
          ? `Assigned to ${fullName(incident.assignee)}`
          : undefined,
      ]),
      href: `/incidents/${incident.id}`,
    })),
  };
}

function isSection(
  section: GlobalSearchSection | null,
): section is GlobalSearchSection {
  return Boolean(section && section.results.length > 0);
}

export async function searchGlobal(
  params: GlobalSearchQuery,
  ctx: RequestContext,
): Promise<GlobalSearchResponse> {
  const query = params.q.trim();

  if (!query) {
    return { data: { query, sections: [], totalCount: 0 } };
  }

  const tasks: Array<Promise<GlobalSearchSection | null>> = [
    searchProjects(query, params.limit, ctx),
  ];

  if (can(ctx, "pins.read")) {
    tasks.push(
      searchPins(query, params.limit, ctx),
      searchPinGroups(query, params.limit, ctx),
      searchSeries(query, params.limit, ctx),
    );
  }

  if (can(ctx, "users.read")) {
    tasks.push(searchUsers(query, params.limit));
  }

  if (can(ctx, "departments.read")) {
    tasks.push(searchTeams(query, params.limit));
  }

  if (can(ctx, "locations.read")) {
    tasks.push(searchLocations(query, params.limit));
  }

  if (can(ctx, "equipment.read")) {
    tasks.push(searchEquipment(query, params.limit));
  }

  if (can(ctx, "inventory.read")) {
    tasks.push(searchInventory(query, params.limit));
  }

  if (canAny(ctx, ["incidents.read", "incidents.write", "incidents.close"])) {
    tasks.push(searchIncidents(query, params.limit, ctx));
  }

  const sections = (await Promise.all(tasks)).filter(isSection);
  const totalCount = sections.reduce(
    (sum, section) => sum + section.totalCount,
    0,
  );

  return { data: { query, sections, totalCount } };
}
