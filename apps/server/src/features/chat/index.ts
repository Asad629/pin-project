import { buildIncidentVisibility } from "@/features/incidents/services/incidentFilterBuilder";
import { buildVisibility } from "@/features/pins/services/pinFilterBuilder";
import { log } from "@/middleware/logger";
import { validate } from "@/middleware/validate";
import {
  authenticate,
  requirePermission,
  type RequestContext,
} from "@/middleware/withAuth";
import { asyncHandler } from "@/utils/asyncHandler";
import { getFullName } from "@/utils/name";
import { assertTenantRecordsExist } from "@/utils/security";
import Boom from "@hapi/boom";
import {
  channelMembersRequestSchema,
  directChannelRequestSchema,
  groupChannelRequestSchema,
  incidentChannelParamsSchema,
  messageParamsSchema,
  pinChannelParamsSchema,
  updateMessageRequestSchema,
} from "@pin/contracts/chat";
import prisma from "@pin/database";
import { Source } from "@pin/database/generated/enums";
import express from "express";
import {
  addMembersToChannel,
  ensureStreamUsersExist,
  generateStreamUserToken,
  getOrCreateDirectChannel,
  getOrCreateGroupChannel,
  getOrCreateIncidentChannel,
  getOrCreatePinChannel,
  removeMembersFromChannel,
  streamServerClient,
  syncBroadcastChannel,
  syncDepartmentChat,
  syncIncidentChat,
  syncPinChat,
  toStreamUserData,
  upsertStreamUser,
} from "./streamClient";
import webhookRouter from "./webhook";

const router = express.Router();

const userWithDepartments = {
  departments: true,
} as const;

router.use("/webhook", webhookRouter);

async function assertPinChatAccess(pinId: string, ctx: RequestContext) {
  const count = await prisma.pin.count({
    where: { id: pinId, deletedAt: null, ...buildVisibility(ctx) },
  });
  if (!count) throw Boom.forbidden("Insufficient pin access");
}

async function assertIncidentChatAccess(
  incidentId: string,
  ctx: RequestContext,
) {
  const count = await prisma.incident.count({
    where: {
      id: incidentId,
      deletedAt: null,
      ...buildIncidentVisibility(ctx),
    },
  });
  if (!count) throw Boom.forbidden("Insufficient incident access");
}

router.get(
  "/token",
  authenticate,
  asyncHandler(async (req, res) => {
    const userId = req.user?.id;

    if (!userId) {
      throw Boom.unauthorized("User not authenticated");
    }

    const user = await prisma.user.findFirst({
      where: { id: userId },
      include: userWithDepartments,
    });

    if (!user) {
      throw Boom.notFound("User not found");
    }

    try {
      await upsertStreamUser(toStreamUserData(user));
    } catch (err) {
      log.error({ err }, "Error upserting stream user");
    }

    const token = generateStreamUserToken(userId);

    res.json({ data: { token } });
  }),
);

router.post(
  "/channels/pin/:pinId",
  validate({
    params: pinChannelParamsSchema,
  }),
  authenticate,
  asyncHandler(async (req, res) => {
    const { pinId } = req.params;
    const userId = req.user?.id;

    if (!userId) {
      throw Boom.unauthorized("User not authenticated");
    }

    await assertPinChatAccess(pinId, req.ctx!);

    const pin = await prisma.pin.findFirst({
      where: { id: pinId },
      include: {
        department: true,
        reportedBy: { include: userWithDepartments },
        assignee: { include: userWithDepartments },
        followers: { include: userWithDepartments },
      },
    });

    if (!pin || pin.deletedAt) {
      throw Boom.notFound("Pin not found");
    }

    const currentUser = await prisma.user.findFirst({
      where: { id: userId },
      include: userWithDepartments,
    });

    const allMembers = [
      pin.reportedBy,
      pin.assignee,
      currentUser,
      ...pin.followers,
    ].filter((m): m is NonNullable<typeof m> => m !== null);

    const uniqueMembers = [
      ...new Map(allMembers.map((m) => [m.id, m])).values(),
    ];

    await ensureStreamUsersExist(uniqueMembers.map((m) => toStreamUserData(m)));

    const memberIds = uniqueMembers.map((m) => m.id);

    const channelResult = await getOrCreatePinChannel({
      pinId,
      creatorId: pin.reportedBy?.id ?? Source.SYSTEM,
      memberIds,
      pinTitle: pin.title,
      departmentColor: pin.department?.color || undefined,
      departmentIcon: pin.department?.icon || undefined,
    });

    await syncPinChat(pinId);

    res.json({ data: channelResult });
  }),
);

router.post(
  "/channels/incident/:incidentId",
  validate({
    params: incidentChannelParamsSchema,
  }),
  authenticate,
  asyncHandler(async (req, res) => {
    const { incidentId } = req.params;
    const userId = req.user?.id;
    if (!userId) {
      throw Boom.unauthorized("User not authenticated");
    }

    await assertIncidentChatAccess(incidentId, req.ctx!);

    const incident = await prisma.incident.findFirst({
      where: { id: incidentId },
      include: {
        reportedBy: { include: userWithDepartments },
        followers: { include: userWithDepartments },
      },
    });

    if (!incident || incident.deletedAt) {
      throw Boom.notFound("Incident not found");
    }

    const currentUser = await prisma.user.findFirst({
      where: { id: userId },
      include: userWithDepartments,
    });

    const incidentAccessUsers = await prisma.user.findMany({
      where: {
        role: { permissions: { array_contains: ["incidents.read"] } },
        deletedAt: null,
      },
      include: userWithDepartments,
    });

    const allMembers = [
      incident.reportedBy,
      currentUser,
      ...incident.followers,
      ...incidentAccessUsers,
    ].filter((m): m is NonNullable<typeof m> => m !== null);

    const uniqueMembers = [
      ...new Map(allMembers.map((m) => [m.id, m])).values(),
    ];

    await ensureStreamUsersExist(uniqueMembers.map((m) => toStreamUserData(m)));

    const memberIds = uniqueMembers.map((m) => m.id);

    const channelResult = await getOrCreateIncidentChannel({
      incidentId,
      creatorId: incident.reportedBy?.id ?? Source.SYSTEM,
      memberIds,
      incidentTitle: incident.title,
    });

    await syncIncidentChat(incidentId);

    res.json({ data: channelResult });
  }),
);

router.post(
  "/channels/pin/:pinId/members",
  validate({
    params: pinChannelParamsSchema,
    body: channelMembersRequestSchema,
  }),
  authenticate,
  requirePermission("pins.write"),
  asyncHandler(async (req, res) => {
    const { pinId } = req.params;
    const { memberIds } = req.body;

    await assertPinChatAccess(pinId, req.ctx!);
    await assertTenantRecordsExist("user", memberIds, "members", {
      deletedAt: null,
    });

    await addMembersToChannel("pin", pinId, memberIds);
    await syncPinChat(pinId);

    res.json({ data: { message: "Members added to channel" } });
  }),
);

router.post(
  "/channels/direct",
  validate({
    body: directChannelRequestSchema,
  }),
  authenticate,
  asyncHandler(async (req, res) => {
    const userId = req.user?.id;
    const { otherUserId } = req.body;

    if (!userId) {
      throw Boom.unauthorized("User not authenticated");
    }

    const [currentUser, otherUser] = await Promise.all([
      prisma.user.findFirst({
        where: { id: userId },
        include: userWithDepartments,
      }),
      prisma.user.findFirst({
        where: { id: otherUserId },
        include: userWithDepartments,
      }),
    ]);

    if (!currentUser) {
      throw Boom.notFound("Current user not found");
    }
    if (!otherUser) {
      throw Boom.notFound("Other user not found");
    }

    await ensureStreamUsersExist(
      [currentUser, otherUser].map((m) => toStreamUserData(m)),
    );

    const channelResult = await getOrCreateDirectChannel(
      userId,
      otherUserId,
      getFullName(otherUser),
    );

    res.json({ data: channelResult });
  }),
);

router.post(
  "/channels/group",
  validate({
    body: groupChannelRequestSchema,
  }),
  authenticate,
  asyncHandler(async (req, res) => {
    const userId = req.user?.id;
    const { memberIds, name } = req.body;

    if (!userId) {
      throw Boom.unauthorized("User not authenticated");
    }

    const allUserIds = [...new Set([userId, ...memberIds])];
    const users = await prisma.user.findMany({
      where: { id: { in: allUserIds } },
      include: userWithDepartments,
    });

    if (users.length !== allUserIds.length) {
      throw Boom.badRequest("One or more users not found");
    }

    await ensureStreamUsersExist(users.map((u) => toStreamUserData(u)));

    const groupName =
      name ||
      users
        .filter((u) => u.id !== userId)
        .map((u) => getFullName(u))
        .join(", ");

    const channelResult = await getOrCreateGroupChannel(
      userId,
      memberIds,
      groupName,
    );

    res.json({ data: channelResult });
  }),
);

router.post(
  "/channels/departments/sync-all",
  authenticate,
  asyncHandler(async (req, res) => {
    const departments = await prisma.department.findMany({
      select: { id: true },
    });

    const results = await Promise.allSettled(
      departments.map((dept) => syncDepartmentChat(dept.id)),
    );

    const succeeded = results.filter((r) => r.status === "fulfilled").length;
    const failed = results.filter((r) => r.status === "rejected").length;

    res.json({
      data: {
        total: departments.length,
        succeeded,
        failed,
      },
    });
  }),
);

router.post(
  "/channels/broadcast/sync",
  authenticate,
  asyncHandler(async (req, res) => {
    await syncBroadcastChannel();
    res.json({ data: { success: true } });
  }),
);

router.delete(
  "/channels/pin/:pinId/members",
  validate({
    params: pinChannelParamsSchema,
    body: channelMembersRequestSchema,
  }),
  authenticate,
  requirePermission("pins.write"),
  asyncHandler(async (req, res) => {
    const { pinId } = req.params;
    const { memberIds } = req.body;

    await assertPinChatAccess(pinId, req.ctx!);
    await assertTenantRecordsExist("user", memberIds, "members", {
      deletedAt: null,
    });

    await removeMembersFromChannel("pin", pinId, memberIds);

    res.json({ data: { message: "Members removed from channel" } });
  }),
);

router.put(
  "/messages/:messageId",
  validate({
    params: messageParamsSchema,
    body: updateMessageRequestSchema,
  }),
  authenticate,
  requirePermission("chat.broadcast"),
  asyncHandler(async (req, res) => {
    const { messageId } = req.params;
    const { text } = req.body;

    const { message } = await streamServerClient.getMessage(messageId);
    await streamServerClient.updateMessage({
      id: messageId,
      text,
      user_id: message.user?.id,
    });

    res.json({ data: { success: true } });
  }),
);

router.delete(
  "/messages/:messageId",
  validate({
    params: messageParamsSchema,
  }),
  authenticate,
  requirePermission("chat.broadcast"),
  asyncHandler(async (req, res) => {
    const { messageId } = req.params;

    await streamServerClient.deleteMessage(messageId, true);

    res.json({ data: { success: true } });
  }),
);

export default router;
