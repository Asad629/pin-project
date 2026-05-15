import { getTenant, getTenantId } from "@/lib/tenantContext";
import { log } from "@/middleware/logger";
import { getFullName } from "@/utils/name";
import Boom from "@hapi/boom";
import prisma from "@pin/database";
import type { User } from "@pin/database/generated/client";
import { createHash } from "crypto";
import { Channel, ChannelData, StreamChat, UserResponse } from "stream-chat";
import { cacheUser, isUserCached } from "./streamUserCache";

const { STREAM_API_KEY, STREAM_API_SECRET } = process.env;

export type ChannelType =
  | "pin"
  | "incident"
  | "direct"
  | "group"
  | "department"
  | "broadcast";

if (!STREAM_API_KEY || !STREAM_API_SECRET) {
  throw Boom.badImplementation(
    "STREAM_API_KEY and STREAM_API_SECRET environment variables are required",
  );
}

export const streamServerClient = StreamChat.getInstance(
  STREAM_API_KEY,
  STREAM_API_SECRET,
);

export function generateStreamUserToken(userId: string): string {
  return streamServerClient.createToken(userId);
}

export interface StreamUserData {
  id: string;
  name: string;
  image?: string;
}

export function toStreamUserData(
  user: Pick<User, "id" | "firstName" | "lastName" | "profilePicture">,
): StreamUserData {
  return {
    id: user.id,
    name: getFullName(user),
    image: user.profilePicture || undefined,
  };
}

interface CustomChannelData extends Partial<ChannelData> {
  created_by_id: string;
  members: string[];
  name?: string;
  status?: string;
  deletedAt?: string | null;
  departmentColor?: string;
  departmentIcon?: string;
  team?: string;
}

export async function upsertStreamUser(
  userData: StreamUserData,
): Promise<void> {
  const tenantId = getTenantId();
  await streamServerClient.upsertUser({
    id: userData.id,
    name: userData.name,
    image: userData.image,
    ...(tenantId && { teams: [tenantId] }),
  } as UserResponse);
}

export async function upsertStreamUserCached(
  userData: StreamUserData,
): Promise<boolean> {
  const isCached = await isUserCached(userData);
  if (isCached) return false;

  await upsertStreamUser(userData);
  await cacheUser(userData);

  return true;
}

export async function getAllChannelMemberIds(
  channelId: string,
  excludeUserId: string,
  channelType: string,
): Promise<string[]> {
  const channel = streamServerClient.channel(channelType, channelId);
  const members = await queryAllMembersRaw(channel);

  return members
    .map((m) => m.user_id)
    .filter((id): id is string => !!id && id !== excludeUserId);
}

function generateDirectChannelId(userIds: string[]): string {
  const sortedIds = [...userIds].sort();
  return createHash("sha256")
    .update(sortedIds.join("-"))
    .digest("hex")
    .substring(0, 40);
}

function generateGroupChannelId(): string {
  const timestamp = Date.now().toString(36);
  const randomPart = Math.random().toString(36).substring(2, 8);
  return `${timestamp}-${randomPart}`;
}

export async function ensureStreamUsersExist(
  users: StreamUserData[],
): Promise<void> {
  if (users.length === 0) return;
  await Promise.all(users.map((user) => upsertStreamUserCached(user)));
}

type ChannelResult = { channelId: string; channelType: string };

async function createOrGetChannel(
  streamType: ChannelType,
  channelId: string,
  creatorId: string,
  memberIds: string[],
  data: Partial<CustomChannelData>,
): Promise<ChannelResult> {
  const tenantId = getTenantId();
  const allMembers = [...new Set([creatorId, ...memberIds])];
  const channel = streamServerClient.channel(streamType, channelId, {
    created_by_id: creatorId,
    members: allMembers,
    ...(tenantId && { team: tenantId }),
    ...data,
  } as CustomChannelData);
  await channel.create();
  return { channelId, channelType: streamType };
}

interface PinChannelOptions {
  pinId: string;
  creatorId: string;
  memberIds: string[];
  pinTitle?: string;
  departmentColor?: string;
  departmentIcon?: string;
}

export async function getOrCreatePinChannel(
  options: PinChannelOptions,
): Promise<ChannelResult> {
  const {
    pinId,
    creatorId,
    memberIds,
    pinTitle,
    departmentColor,
    departmentIcon,
  } = options;
  return createOrGetChannel("pin", pinId, creatorId, memberIds, {
    name: pinTitle,
    departmentColor,
    departmentIcon,
  });
}

export async function getPinChannel(pinId: string): Promise<Channel> {
  const channel = streamServerClient.channel("pin", pinId);
  return channel;
}

interface IncidentChannelOptions {
  incidentId: string;
  creatorId: string;
  memberIds: string[];
  incidentTitle?: string;
}

export async function getOrCreateIncidentChannel(
  options: IncidentChannelOptions,
): Promise<ChannelResult> {
  const { incidentId, creatorId, memberIds, incidentTitle } = options;
  return createOrGetChannel("incident", incidentId, creatorId, memberIds, {
    name: incidentTitle,
  });
}

export async function getOrCreateDirectChannel(
  creatorId: string,
  otherUserId: string,
  otherUserName?: string,
): Promise<ChannelResult> {
  const memberIds = [creatorId, otherUserId];
  return createOrGetChannel(
    "direct",
    generateDirectChannelId(memberIds),
    creatorId,
    [otherUserId],
    {
      ...(otherUserName && { name: otherUserName }),
    },
  );
}

export async function getOrCreateGroupChannel(
  creatorId: string,
  memberIds: string[],
  groupName?: string,
): Promise<ChannelResult> {
  return createOrGetChannel(
    "group",
    generateGroupChannelId(),
    creatorId,
    memberIds,
    {
      name: groupName,
    },
  );
}

export async function addMembersToChannel(
  channelType: ChannelType,
  channelId: string,
  memberIds: string[],
): Promise<void> {
  const channel = streamServerClient.channel(channelType, channelId);
  await channel.addMembers(memberIds);
}

export async function removeMembersFromChannel(
  channelType: ChannelType,
  channelId: string,
  memberIds: string[],
): Promise<void> {
  const channel = streamServerClient.channel(channelType, channelId);
  await channel.removeMembers(memberIds);
}

async function setChannelDeletedAt(
  streamType: ChannelType,
  channelId: string,
  deleted: boolean,
): Promise<boolean> {
  const channel = streamServerClient.channel(streamType, channelId);

  try {
    const updateData: Record<string, unknown> = {
      deletedAt: deleted ? new Date().toISOString() : null,
    };
    await channel.updatePartial({ set: updateData });
    return true;
  } catch (error: unknown) {
    if (isChannelNotFoundError(error)) return false;
    log.error({ err: error }, "Error updating Stream Chat channel deletedAt");
    return false;
  }
}

export async function softDeletePinChannel(pinId: string): Promise<boolean> {
  return setChannelDeletedAt("pin", pinId, true);
}

export async function restorePinChannel(pinId: string): Promise<boolean> {
  return setChannelDeletedAt("pin", pinId, false);
}

export async function softDeleteIncidentChannel(
  incidentId: string,
): Promise<boolean> {
  return setChannelDeletedAt("incident", incidentId, true);
}

export async function restoreIncidentChannel(
  incidentId: string,
): Promise<boolean> {
  return setChannelDeletedAt("incident", incidentId, false);
}

const STREAM_MEMBER_BATCH_SIZE = 100;

async function addMembersInBatches(
  channel: ReturnType<typeof streamServerClient.channel>,
  memberIds: string[],
): Promise<void> {
  for (let i = 0; i < memberIds.length; i += STREAM_MEMBER_BATCH_SIZE) {
    const batch = memberIds.slice(i, i + STREAM_MEMBER_BATCH_SIZE);
    await channel.addMembers(batch);
  }
}

const QUERY_MEMBERS_LIMIT = 100;

type ChannelMember = { user_id?: string; role?: string; user?: UserResponse };

async function queryAllMembersRaw(
  channel: ReturnType<typeof streamServerClient.channel>,
): Promise<ChannelMember[]> {
  const allMembers: ChannelMember[] = [];
  let offset = 0;

  while (true) {
    const response = await channel.queryMembers(
      {},
      {},
      { limit: QUERY_MEMBERS_LIMIT, offset },
    );
    const batch = response.members || [];
    allMembers.push(...batch);
    if (batch.length < QUERY_MEMBERS_LIMIT) break;
    offset += QUERY_MEMBERS_LIMIT;
  }

  return allMembers;
}

function isChannelNotFoundError(error: unknown): boolean {
  const err = error as { code?: number; message?: string };
  return (
    err?.code === 16 ||
    !!err?.message?.includes("channel doesn't exist") ||
    !!err?.message?.includes("GetOrCreateChannel failed")
  );
}

interface SyncChannelOptions {
  entityId: string;
  type?: ChannelType;
  memberIds: string[];
  name?: string;
  status?: string;
  departmentColor?: string;
  departmentIcon?: string;
}

type SyncResult = { synced: boolean; members: ChannelMember[] };

async function syncChannel(options: SyncChannelOptions): Promise<SyncResult> {
  const {
    entityId,
    type = "pin",
    memberIds,
    name,
    status,
    departmentColor,
    departmentIcon,
  } = options;
  const tenantId = getTenantId();
  const channel = streamServerClient.channel(type, entityId);

  try {
    const response = await channel.query({ messages: { limit: 0 } });
    if (!response.channel) return { synced: false, members: [] };

    const updateData: Record<string, unknown> = {};

    if (tenantId && response.channel.team !== tenantId) {
      updateData.team = tenantId;
    }

    if (name) updateData.name = name;
    if (status !== undefined) updateData.status = status;
    if (departmentColor) updateData.departmentColor = departmentColor;
    if (departmentIcon) updateData.departmentIcon = departmentIcon;

    if (Object.keys(updateData).length > 0) {
      await channel.updatePartial({ set: updateData });
    }

    const rawMembers = await queryAllMembersRaw(channel);
    const currentMemberIds = new Set(
      rawMembers.map((m) => m.user_id).filter(Boolean) as string[],
    );
    const membersToAdd = memberIds.filter((id) => !currentMemberIds.has(id));

    if (membersToAdd.length) {
      await addMembersInBatches(channel, membersToAdd);
    }

    const expectedMemberIds = new Set(memberIds);
    const membersToRemove = [...currentMemberIds].filter(
      (id) => id && !expectedMemberIds.has(id),
    ) as string[];
    if (membersToRemove.length > 0) {
      await channel.removeMembers(membersToRemove);
    }

    return { synced: true, members: rawMembers };
  } catch (error: unknown) {
    const err = error as { code?: number; message?: string };
    if (isChannelNotFoundError(error) || err?.message?.includes("created_by")) {
      return { synced: false, members: [] };
    }
    throw error;
  }
}

export async function syncPinChat(pinId: string): Promise<void> {
  const pin = await prisma.pin.findFirst({
    where: { id: pinId },
    include: {
      department: true,
      reportedBy: true,
      assignee: true,
      followers: true,
      completion: true,
    },
  });

  if (!pin || pin.deletedAt) return;

  const departmentUsers = pin.departmentId
    ? await prisma.user.findMany({
        where: {
          departments: { some: { id: pin.departmentId } },
          deletedAt: null,
        },
      })
    : [];

  const allMembers = [
    pin.reportedBy,
    pin.assignee,
    ...pin.followers,
    ...departmentUsers,
  ];

  const members = allMembers.filter((m) => m !== null);
  const uniqueMembers = [...new Map(members.map((m) => [m.id, m])).values()];

  await Promise.all(
    uniqueMembers.map((m) => upsertStreamUserCached(toStreamUserData(m))),
  );

  await restorePinChannel(pinId);
  await syncChannel({
    entityId: pinId,
    memberIds: uniqueMembers.map((m) => m.id),
    name: pin.title,
    status: pin.status,
    departmentColor: pin.department?.color || undefined,
    departmentIcon: pin.department?.icon || undefined,
  });
}

export async function syncIncidentChat(incidentId: string): Promise<void> {
  const incident = await prisma.incident.findFirst({
    where: { id: incidentId },
    include: {
      reportedBy: true,
      followers: true,
      completion: true,
    },
  });

  if (!incident || incident.deletedAt) return;

  const incidentAccessUsers = await prisma.user.findMany({
    where: {
      role: { permissions: { array_contains: ["incidents.read"] } },
      deletedAt: null,
    },
  });

  const allMembers = [...incident.followers, ...incidentAccessUsers];
  if (incident.reportedBy) allMembers.push(incident.reportedBy);

  const uniqueMembers = [...new Map(allMembers.map((m) => [m.id, m])).values()];

  await Promise.all(
    uniqueMembers.map((m) => upsertStreamUserCached(toStreamUserData(m))),
  );

  await restoreIncidentChannel(incidentId);
  await syncChannel({
    entityId: incidentId,
    type: "incident",
    memberIds: uniqueMembers.map((m) => m.id),
    name: incident.title,
    status: incident.status,
  });
}

interface DepartmentChannelOptions {
  departmentId: string;
  creatorId: string;
  memberIds: string[];
  departmentName: string;
  departmentColor?: string;
  departmentIcon?: string;
}

export async function getOrCreateDepartmentChannel(
  options: DepartmentChannelOptions,
): Promise<ChannelResult> {
  const {
    departmentId,
    creatorId,
    memberIds,
    departmentName,
    departmentColor,
    departmentIcon,
  } = options;
  return createOrGetChannel("department", departmentId, creatorId, memberIds, {
    name: `${departmentName} Department`,
    departmentColor,
    departmentIcon,
  });
}

export async function syncDepartmentChat(departmentId: string): Promise<void> {
  const department = await prisma.department.findFirst({
    where: { id: departmentId },
    include: {
      users: {
        where: { deletedAt: null },
      },
    },
  });

  if (!department) return;

  const uniqueMembers = department.users;

  await Promise.all(
    uniqueMembers.map((m) => upsertStreamUserCached(toStreamUserData(m))),
  );

  const memberIds = uniqueMembers.map((m) => m.id);

  const { synced } = await syncChannel({
    entityId: departmentId,
    type: "department",
    memberIds,
    name: `${department.name} Department`,
    departmentColor: department.color || undefined,
    departmentIcon: department.icon || undefined,
  });

  if (!synced && memberIds.length > 0) {
    await getOrCreateDepartmentChannel({
      departmentId,
      creatorId: memberIds[0],
      memberIds,
      departmentName: department.name,
      departmentColor: department.color || undefined,
      departmentIcon: department.icon || undefined,
    });
  }
}

export async function deleteDepartmentChannel(
  departmentId: string,
): Promise<void> {
  const channel = streamServerClient.channel("department", departmentId);

  try {
    await channel.delete();
  } catch (error: unknown) {
    if (!isChannelNotFoundError(error)) {
      log.error(
        { err: error, departmentId },
        "Failed to delete department channel",
      );
    }
  }
}

interface BroadcastChannelOptions {
  creatorId: string;
  memberIds: string[];
  moderatorIds: string[];
}

export async function getOrCreateBroadcastChannel(
  options: BroadcastChannelOptions,
): Promise<ChannelResult> {
  const { creatorId, memberIds, moderatorIds } = options;
  const tenantId = getTenantId();

  const allMembers = [...new Set([creatorId, ...memberIds])];
  const initialMembers = allMembers.slice(0, STREAM_MEMBER_BATCH_SIZE);
  const remainingMembers = allMembers.slice(STREAM_MEMBER_BATCH_SIZE);

  const channel = streamServerClient.channel("broadcast", tenantId, {
    created_by_id: creatorId,
    members: initialMembers,
    name: "PIN ANNOUNCEMENTS",
    frozen: true,
    team: tenantId,
  } as CustomChannelData);
  await channel.create();

  if (remainingMembers.length > 0) {
    await addMembersInBatches(channel, remainingMembers);
  }

  if (moderatorIds.length > 0) {
    await channel.addModerators(moderatorIds);
  }

  return { channelId: tenantId, channelType: "broadcast" };
}

export async function syncBroadcastChannel(): Promise<void> {
  const tenant = getTenant();

  const allUsers = await prisma.user.findMany({
    where: { deletedAt: null },
  });

  if (allUsers.length === 0) return;

  for (let i = 0; i < allUsers.length; i += STREAM_MEMBER_BATCH_SIZE) {
    const batch = allUsers.slice(i, i + STREAM_MEMBER_BATCH_SIZE);
    const streamUsers = batch.map((u) => {
      const data = toStreamUserData(u);
      return {
        id: data.id,
        name: data.name,
        image: data.image,
        teams: [tenant.id],
      } as UserResponse;
    });
    await streamServerClient.upsertUsers(streamUsers);
  }

  const memberIds = allUsers.map((u) => u.id);

  const usersWithRoles = await prisma.user.findMany({
    where: { deletedAt: null },
    select: {
      id: true,
      role: { select: { permissions: true } },
    },
  });
  const adminIds = usersWithRoles
    .filter((u) => (u.role.permissions as string[]).includes("chat.broadcast"))
    .map((u) => u.id);

  const { synced, members: currentMembers } = await syncChannel({
    entityId: tenant.id,
    type: "broadcast",
    memberIds,
    name: "PIN ANNOUNCEMENTS",
  });

  if (!synced) {
    await getOrCreateBroadcastChannel({
      creatorId: memberIds[0],
      memberIds,
      moderatorIds: adminIds,
    });
    return;
  }

  const channel = streamServerClient.channel("broadcast", tenant.id);

  try {
    const expectedAdminIds = new Set(adminIds);

    const toPromote = adminIds.filter(
      (id) =>
        !currentMembers.some((m) => m.user_id === id && m.role === "moderator"),
    );
    const toDemote = currentMembers
      .filter(
        (m) =>
          m.role === "moderator" &&
          m.user_id &&
          !expectedAdminIds.has(m.user_id),
      )
      .map((m) => m.user_id!);

    if (toPromote.length > 0) await channel.addModerators(toPromote);
    if (toDemote.length > 0) await channel.demoteModerators(toDemote);
  } catch (error) {
    log.error({ err: error }, "Failed to sync broadcast channel members");
  }

  try {
    await channel.updatePartial({ set: { frozen: true } });
  } catch (error) {
    log.error(
      { err: error },
      "Failed to ensure broadcast channel frozen state",
    );
  }
}

export default streamServerClient;
