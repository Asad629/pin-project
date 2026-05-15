import { useCallback, useEffect, useState } from "react";
import type { ChannelFilters, StreamChat } from "stream-chat";
import type {
  AttachmentFilterType,
  AttachmentSearchResult,
  SearchResultAttachment,
} from "../types";
import { ALL_CHANNEL_TYPES, ATTACHMENT_FILTER_MAP } from "../types";
import { getChannelDisplayName } from "../utils/channelName";
import { parseCid } from "../utils/channelUtils";

const SEARCH_LIMIT = 30;

interface UseAttachmentSearchReturn {
  results: AttachmentSearchResult[];
  isSearching: boolean;
  isLoadingMore: boolean;
  hasSearched: boolean;
  error: string | null;
  hasNextPage: boolean;
  loadMore: () => void;
}

function transformResults(
  results: Awaited<ReturnType<StreamChat["search"]>>["results"],
  client: StreamChat,
  userId: string,
  filterType: AttachmentFilterType,
): AttachmentSearchResult[] {
  const streamType = ATTACHMENT_FILTER_MAP[filterType];

  return results
    .map((r) => {
      const msg = r.message;
      const cid = msg.cid || "";
      const { type: channelType, id: channelId } = parseCid(cid);
      const chan = msg.channel as unknown as
        | {
            name?: string;
            departmentColor?: string;
            departmentIcon?: string;
          }
        | undefined;

      let channelName = chan?.name || "";
      if (!channelName) {
        const activeChannel = client.activeChannels[cid];
        if (activeChannel) {
          channelName = getChannelDisplayName(
            activeChannel,
            channelType,
            userId,
          );
        } else if (channelType === "direct") {
          channelName = msg.user?.name || "Direct Message";
        }
      }

      const attachments: SearchResultAttachment[] = (msg.attachments || [])
        .filter((a) => a.type === streamType)
        .map((a) => ({
          type: a.type || streamType,
          imageUrl: a.image_url || a.asset_url,
          thumbUrl: a.thumb_url || a.image_url,
          assetUrl: a.asset_url,
          title: a.title || a.fallback,
          fileSize: typeof a.file_size === "number" ? a.file_size : undefined,
          mimeType: a.mime_type,
        }));

      if (attachments.length === 0) return null;

      const searchResult: AttachmentSearchResult = {
        messageId: msg.id,
        channelId,
        channelName,
        channelType,
        senderName: msg.user?.name || "Unknown",
        senderId: msg.user?.id || "",
        createdAt: new Date(msg.created_at || Date.now()),
        attachments,
        departmentColor: chan?.departmentColor,
        departmentIcon: chan?.departmentIcon,
      };
      return searchResult;
    })
    .filter((r): r is AttachmentSearchResult => r !== null);
}

export function useAttachmentSearch(
  client: StreamChat | null,
  userId: string,
  filter: AttachmentFilterType | null,
): UseAttachmentSearchReturn {
  const [results, setResults] = useState<AttachmentSearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [nextCursor, setNextCursor] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (!client || !userId || !filter) {
      setResults([]);
      setIsSearching(false);
      setError(null);
      setNextCursor(undefined);
      setHasSearched(false);
      return;
    }

    const abortController = new AbortController();
    const streamType = ATTACHMENT_FILTER_MAP[filter];

    const performSearch = async () => {
      setIsSearching(true);
      setError(null);
      setNextCursor(undefined);

      try {
        const channelFilters: ChannelFilters = {
          type: { $in: ALL_CHANNEL_TYPES } as unknown as string,
          members: { $in: [userId] },
        };

        const response = await client.search(
          channelFilters,
          { "attachments.type": { $eq: streamType } },
          { limit: SEARCH_LIMIT, sort: [{ created_at: -1 }] },
        );

        if (abortController.signal.aborted) return;

        setResults(transformResults(response.results, client, userId, filter));
        setNextCursor(response.next || undefined);
        setHasSearched(true);
      } catch {
        if (abortController.signal.aborted) return;
        setError("Failed to search attachments");
        setResults([]);
        setHasSearched(true);
      } finally {
        if (!abortController.signal.aborted) {
          setIsSearching(false);
        }
      }
    };

    performSearch();

    return () => {
      abortController.abort();
    };
  }, [client, userId, filter]);

  const loadMore = useCallback(async () => {
    if (
      !client ||
      !userId ||
      !filter ||
      !nextCursor ||
      isLoadingMore ||
      isSearching
    )
      return;

    setIsLoadingMore(true);
    const streamType = ATTACHMENT_FILTER_MAP[filter];

    try {
      const channelFilters: ChannelFilters = {
        type: { $in: ALL_CHANNEL_TYPES } as unknown as string,
        members: { $in: [userId] },
      };

      const response = await client.search(
        channelFilters,
        { "attachments.type": { $eq: streamType } },
        { limit: SEARCH_LIMIT, sort: [{ created_at: -1 }], next: nextCursor },
      );

      setResults((prev) => [
        ...prev,
        ...transformResults(response.results, client, userId, filter),
      ]);
      setNextCursor(response.next || undefined);
    } catch (error) {
      console.warn("Attachment search load-more failed:", error);
    } finally {
      setIsLoadingMore(false);
    }
  }, [client, userId, filter, nextCursor, isLoadingMore, isSearching]);

  return {
    results,
    isSearching,
    isLoadingMore,
    hasSearched,
    error,
    hasNextPage: !!nextCursor,
    loadMore,
  };
}
