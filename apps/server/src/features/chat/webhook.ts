import { sendPushNotification } from "@/features/notifications/sendPushNotification";
import { getRedisConnection } from "@/lib/redis";
import { runWithTenant } from "@/lib/tenantContext";
import { log } from "@/middleware/logger";
import { dndUserSelect, isUserInDnd } from "@/utils/dnd";
import Boom from "@hapi/boom";
import prisma from "@pin/database";
import type { Tenant } from "@pin/database/generated/client";
import { Request, Response, Router } from "express";
import type { Event } from "stream-chat";
import { getAllChannelMemberIds, streamServerClient } from "./streamClient";

const router = Router();

const WEBHOOK_DEDUP_PREFIX = "chat-webhook";
const WEBHOOK_DEDUP_TTL = 300;
const MAX_MESSAGE_LENGTH = 100;
const TRUNCATED_LENGTH = 97;

const REACTION_EMOJI_MAP: Record<string, string> = {
  like: "👍",
  love: "❤️",
  haha: "😂",
  wow: "😮",
  sad: "😢",
  angry: "😡",
};

const INCLUDE_SENDER_IN_BODY = new Set([
  "pin",
  "incident",
  "group",
  "department",
  "broadcast",
]);

async function isAlreadyProcessed(key: string): Promise<boolean> {
  try {
    const redis = getRedisConnection();
    const result = await redis.set(
      `${WEBHOOK_DEDUP_PREFIX}:${key}`,
      "1",
      "EX",
      WEBHOOK_DEDUP_TTL,
      "NX",
    );
    return result === null;
  } catch {
    return false;
  }
}

function truncate(text: string): string {
  return text.length > MAX_MESSAGE_LENGTH
    ? `${text.substring(0, TRUNCATED_LENGTH)}...`
    : text;
}

async function getPushTokens(
  recipientIds: string[],
  timezone: string,
): Promise<{ token: string }[]> {
  const tokens = await prisma.pushToken.findMany({
    where: { userId: { in: recipientIds } },
    select: {
      token: true,
      user: { select: dndUserSelect },
    },
  });
  return tokens.filter((t) => !isUserInDnd(t.user, timezone));
}

async function sendPushToTokens(
  pushTokens: { token: string }[],
  title: string,
  body: string,
  data: Record<string, unknown>,
): Promise<void> {
  await Promise.allSettled(
    pushTokens.map((pt) => sendPushNotification(pt.token, title, body, data)),
  );
}

function buildNavigationData(
  channelId: string,
  messageId: string,
  streamType: string,
): Record<string, unknown> | null {
  switch (streamType) {
    case "pin":
      return { id: channelId, navigateTo: "chat", chatMessageId: messageId };
    case "incident":
      return {
        incidentId: channelId,
        navigateTo: "chat",
        chatMessageId: messageId,
      };
    case "direct":
    case "group":
    case "department":
    case "broadcast":
      return { channelId, navigateTo: streamType, chatMessageId: messageId };
    default:
      return null;
  }
}

async function resolveTitle(
  channelId: string,
  channelName: string | undefined,
  senderName: string | undefined,
  streamType: string,
): Promise<string> {
  switch (streamType) {
    case "pin":
      return `💬 ${channelName ?? "Pin"}`;
    case "incident":
      return `💬 ${channelName ?? "Incident"}`;
    case "direct":
      return `💬 ${senderName ?? "New Message"}`;
    case "group": {
      const channel = streamServerClient.channel(streamType, channelId);
      const data = await channel.query({ members: { limit: 1 } });
      const name =
        (data.channel as { name?: string } | undefined)?.name ?? "Group Chat";
      return `💬 ${name}`;
    }
    case "department": {
      const department = await prisma.department.findFirst({
        where: { id: channelId },
        select: { name: true },
      });
      return `💬 ${department?.name ?? "Department"} Department`;
    }
    case "broadcast":
      return "📢 PIN ANNOUNCEMENTS";
    default:
      return "💬 New Message";
  }
}

function getTenantIdFromEvent(event: Event): string | undefined {
  return (event.channel as any)?.team as string | undefined;
}

async function handleNewMessage(event: Event, tenant: Tenant): Promise<void> {
  const channelId = event.channel_id;
  const message = event.message;
  if (!channelId || !message || message.parent_id) return;

  const channelType = event.channel_type;
  const isSystemMessage = message.type === "system";
  const isActivityLog =
    isSystemMessage && (message as { isActivityLog?: boolean }).isActivityLog;

  if (isSystemMessage && channelType !== "broadcast" && !isActivityLog) return;
  if (isActivityLog) return;
  if (!isSystemMessage && !message.user) return;
  if (!isSystemMessage && !message.text && !message.attachments?.length) return;
  if (await isAlreadyProcessed(`msg:${message.id}`)) return;

  await runWithTenant(tenant, async () => {
    if (
      !isSystemMessage &&
      (channelType === "pin" || channelType === "incident")
    ) {
      streamServerClient
        .channel(channelType!, channelId)
        .updatePartial({
          set: { hasUserMessages: true } as Record<string, unknown>,
        })
        .catch((err: unknown) =>
          log.error(
            { err, channelId },
            "Chat webhook failed to set hasUserMessages",
          ),
        );
    }

    const senderName = isSystemMessage ? "Pin" : message.user?.name;
    const channelName = (event.channel as { name?: string } | undefined)?.name;
    const streamType = channelType ?? "pin";

    const memberIds = await getAllChannelMemberIds(
      channelId,
      message.user?.id ?? "system",
      streamType,
    );
    if (memberIds.length === 0) return;

    const title = await resolveTitle(
      channelId,
      channelName,
      senderName,
      streamType,
    );
    const messageText = message.text ?? "Sent an attachment";
    const body = INCLUDE_SENDER_IN_BODY.has(streamType)
      ? `${senderName}: ${truncate(messageText)}`
      : truncate(messageText);

    const navData = buildNavigationData(channelId, message.id, streamType);
    if (!navData) return;

    const pushTokens = await getPushTokens(memberIds, tenant.timezone);
    if (pushTokens.length === 0) return;

    await sendPushToTokens(pushTokens, title, body, navData);
  });
}

async function handleReactionNew(event: Event, tenant: Tenant): Promise<void> {
  const channelId = event.channel_id;
  const message = event.message;
  const reaction = event.reaction;
  if (!channelId || !message || !reaction) return;

  const reactorId = reaction.user_id || (reaction.user as { id?: string })?.id;
  const messageAuthorId = message.user?.id;
  if (!reactorId || !messageAuthorId || reactorId === messageAuthorId) return;

  if (
    await isAlreadyProcessed(`rxn:${reactorId}-${message.id}-${reaction.type}`)
  )
    return;

  const navData = buildNavigationData(
    channelId,
    message.id,
    event.channel_type ?? "",
  );
  if (!navData) return;

  await runWithTenant(tenant, async () => {
    const pushTokens = await getPushTokens([messageAuthorId], tenant.timezone);
    if (pushTokens.length === 0) return;

    const reactorName = (reaction.user as { name?: string })?.name ?? "Someone";
    const emoji =
      REACTION_EMOJI_MAP[reaction.type ?? ""] ?? reaction.type ?? "👍";
    const messagePreview = message.text ? truncate(message.text) : "a message";

    await sendPushToTokens(
      pushTokens,
      "Reacted to your message",
      `${reactorName} reacted ${emoji} to: ${messagePreview}`,
      navData,
    );
  });
}

router.post("/", (req: Request, res: Response, next) => {
  try {
    const signature = req.headers["x-signature"] as string | undefined;

    if (!req.rawBody || !signature) {
      throw Boom.unauthorized("Missing signature or body");
    }

    if (!streamServerClient.verifyWebhook(req.rawBody, signature)) {
      throw Boom.unauthorized("Invalid signature");
    }

    const event = req.body as Event;
    const tenantId = getTenantIdFromEvent(event);

    if (
      !tenantId ||
      (event.type !== "message.new" && event.type !== "reaction.new")
    ) {
      res.json({ data: { received: true } });
      return;
    }

    const work = prisma.tenant
      .findFirst({ where: { id: tenantId } })
      .then((tenant) => {
        if (!tenant) return;
        if (event.type === "message.new")
          return handleNewMessage(event, tenant);
        if (event.type === "reaction.new")
          return handleReactionNew(event, tenant);
      });

    work.catch((err: unknown) =>
      log.error({ err }, "Chat webhook processing error"),
    );
    res.json({ data: { received: true } });
  } catch (err) {
    next(err);
  }
});

export default router;
