import { useEffect, useState } from "react";
import type { Channel as StreamChannel } from "stream-chat";
import type { HeaderMember } from "../components/EntityChatHeader";

interface UseChannelMembersReturn {
  memberCount: number;
  headerMembers: HeaderMember[];
  channelMemberIds: Set<string>;
}

function extractMemberData(
  members: Record<string, { user?: { name?: string; image?: string } }>,
) {
  return {
    memberIds: new Set(Object.keys(members)),
    count: Object.keys(members).length,
    headers: Object.values(members).map((m) => ({
      name: m.user?.name || "",
      image: (m.user as any)?.image,
    })),
  };
}

export function useChannelMembers(
  channel: StreamChannel | null,
  _client: unknown,
): UseChannelMembersReturn {
  const [memberCount, setMemberCount] = useState(0);
  const [headerMembers, setHeaderMembers] = useState<HeaderMember[]>([]);
  const [channelMemberIds, setChannelMemberIds] = useState<Set<string>>(
    new Set(),
  );

  useEffect(() => {
    if (!channel) return;

    const members = channel.state.members || {};
    const data = extractMemberData(members);
    setChannelMemberIds(data.memberIds);
    setMemberCount(data.count);
    setHeaderMembers(data.headers);
  }, [channel]);

  useEffect(() => {
    if (!channel) return;

    const updateMemberData = () => {
      const members = channel.state.members || {};
      const data = extractMemberData(members);
      setChannelMemberIds(data.memberIds);
      setMemberCount(data.count);
      setHeaderMembers(data.headers);
    };

    channel.on("member.added", updateMemberData);
    channel.on("member.removed", updateMemberData);

    return () => {
      channel.off("member.added", updateMemberData);
      channel.off("member.removed", updateMemberData);
    };
  }, [channel]);

  return { memberCount, headerMembers, channelMemberIds };
}
