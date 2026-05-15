import type { User } from "@pin/contracts/entities";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type RefObject,
  type SetStateAction,
} from "react";
import { getFullName } from "shared/utils/name";
import { toast } from "sonner-native";
import type {
  Message,
  SendMessageAPIResponse,
  Channel as StreamChannel,
} from "stream-chat";
import type { UpdateModeRef } from "../components/CustomMessageInput";
import type { MentionUser } from "../types";
import { escapeRegex } from "../utils/escapeRegex";

interface UseMentionHandlingOptions {
  channel: StreamChannel | null;
  entityId: string;
  followers: Array<{ id: string }> | undefined;
  updateFollowers: (followerIds: string[]) => Promise<unknown>;
  updateModeRef: RefObject<UpdateModeRef | null>;
  tenantId: string | undefined;
}

interface UseMentionHandlingReturn {
  pendingMention: MentionUser | null;
  pendingMentionQuery: string | null;
  autoMentionedUsers: MentionUser[];
  channelMemberIds: Set<string>;
  setChannelMemberIds: Dispatch<SetStateAction<Set<string>>>;
  handleSelectMember: (user: MentionUser, query: string) => void;
  handleSelectNonMember: (user: User, query: string) => void;
  handleMentionInserted: (user: MentionUser) => void;
  doSendMessageRequest: (
    channelId: string,
    messageData: Message,
  ) => Promise<SendMessageAPIResponse>;
}

export function useMentionHandling({
  channel,
  entityId,
  followers,
  updateFollowers,
  updateModeRef,
  tenantId,
}: UseMentionHandlingOptions): UseMentionHandlingReturn {
  const [pendingMention, setPendingMention] = useState<MentionUser | null>(
    null,
  );
  const [pendingMentionQuery, setPendingMentionQuery] = useState<string | null>(
    null,
  );
  const [autoMentionedUsers, setAutoMentionedUsers] = useState<MentionUser[]>(
    [],
  );
  const [channelMemberIds, setChannelMemberIds] = useState<Set<string>>(
    new Set(),
  );

  const isAddingFollowerRef = useRef(false);
  const followerIdsRef = useRef<string[]>([]);

  useEffect(() => {
    if (followers) {
      followerIdsRef.current = followers.map((f) => f.id);
    }
  }, [followers]);

  const doSendMessageRequest = useCallback(
    async (
      channelId: string,
      messageData: Message,
    ): Promise<SendMessageAPIResponse> => {
      if (!channel) throw new Error("Channel not initialized");
      const mentionedUsers = Array.isArray(messageData.mentioned_users)
        ? (messageData.mentioned_users as Array<
            string | { id: string; name?: string }
          >)
        : [];
      const hasUserObjects = mentionedUsers.some(
        (user) => typeof user === "object" && user !== null,
      );
      const mentionedUserIds = new Set(
        mentionedUsers.map((user) =>
          typeof user === "string" ? user : user.id,
        ),
      );
      const textValue =
        typeof messageData.text === "string" ? messageData.text : "";
      const autoMentionUsers = autoMentionedUsers.filter((user) => {
        const pattern = `(?:^|\\s)@${escapeRegex(user.name)}(?=\\s|$|[.,!?])`;
        return (
          new RegExp(pattern).test(textValue) && !mentionedUserIds.has(user.id)
        );
      });
      const isUpdate = updateModeRef.current?.isUpdateMode === true;
      const result = await channel.sendMessage({
        ...messageData,
        mentioned_users:
          autoMentionUsers.length > 0
            ? [
                ...mentionedUsers,
                ...autoMentionUsers.map((user) =>
                  hasUserObjects ? { id: user.id, name: user.name } : user.id,
                ),
              ]
            : mentionedUsers,
        tenantId,
        ...(isUpdate && { isUpdate: true }),
      } as Message);
      if ((channel.data as Record<string, unknown>)?.hasUserMessages !== true) {
        (
          channel.updatePartial as (update: {
            set: Record<string, unknown>;
          }) => Promise<unknown>
        )({ set: { hasUserMessages: true } }).catch(() => {});
      }
      if (isUpdate) {
        updateModeRef.current?.reset();
      }
      if (autoMentionedUsers.length > 0) {
        setAutoMentionedUsers([]);
      }
      return result;
    },
    [autoMentionedUsers, channel, tenantId, updateModeRef],
  );

  const handleSelectMember = useCallback((user: MentionUser, query: string) => {
    setPendingMentionQuery(query || null);
    setPendingMention(user);
  }, []);

  const handleSelectNonMember = useCallback(
    async (user: User, query: string) => {
      if (isAddingFollowerRef.current) return;
      if (!entityId) return;

      isAddingFollowerRef.current = true;
      try {
        const currentFollowerIds = followerIdsRef.current;
        const nextFollowerIds = currentFollowerIds.includes(user.id)
          ? currentFollowerIds
          : [...currentFollowerIds, user.id];

        if (nextFollowerIds.length !== currentFollowerIds.length) {
          await updateFollowers(nextFollowerIds);
          followerIdsRef.current = nextFollowerIds;
        }

        setChannelMemberIds((prev) => {
          if (prev.has(user.id)) return prev;
          const next = new Set(prev);
          next.add(user.id);
          return next;
        });

        toast.success(`${getFullName(user)} added as follower`);
        setPendingMentionQuery(query || null);
        setPendingMention({
          id: user.id,
          name: getFullName(user),
          image: user.profilePicture,
        });
      } catch (error) {
        console.error("Error adding follower:", error);
        toast.error("Failed to add follower");
      } finally {
        isAddingFollowerRef.current = false;
      }
    },
    [entityId, updateFollowers],
  );

  const handleMentionInserted = useCallback((user: MentionUser) => {
    setPendingMention(null);
    setPendingMentionQuery(null);
    setAutoMentionedUsers((prev) => {
      if (prev.some((u) => u.id === user.id)) return prev;
      return [...prev, user];
    });
  }, []);

  return {
    pendingMention,
    pendingMentionQuery,
    autoMentionedUsers,
    channelMemberIds,
    setChannelMemberIds,
    handleSelectMember,
    handleSelectNonMember,
    handleMentionInserted,
    doSendMessageRequest,
  };
}
