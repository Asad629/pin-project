import type { ReadStatus } from "../components/MessageReadStatus";

interface MemberReadState {
  last_read?: Date | string;
}

type ReadStateMap = Record<string, MemberReadState | undefined>;

interface MemberInfo {
  user_id: string;
  user?: {
    id?: string;
    name?: string;
    departmentName?: string;
    departmentColor?: string;
  };
}

export interface ReadReceipt {
  userId: string;
  name: string;
  image?: string;
  readAt: string | null;
}

export interface ReadStatusResult {
  status: ReadStatus;
  receipts: ReadReceipt[];
}

export function calculateReadStatus(
  messageCreatedAt: Date | string | number,
  currentUserId: string,
  members: MemberInfo[],
  readState: ReadStateMap,
): ReadStatus {
  return calculateDetailedReadStatus(
    messageCreatedAt,
    currentUserId,
    members,
    readState,
  ).status;
}

export function calculateDetailedReadStatus(
  messageCreatedAt: Date | string | number,
  currentUserId: string,
  members: MemberInfo[],
  readState: ReadStateMap,
): ReadStatusResult {
  const messageTime = new Date(messageCreatedAt).getTime();
  const otherMembers = members.filter((m) => m.user_id !== currentUserId);
  const totalOthers = otherMembers.length;

  if (totalOthers === 0) {
    return { status: "sent", receipts: [] };
  }

  const receipts: ReadReceipt[] = [];
  let readCount = 0;

  for (const member of otherMembers) {
    const memberRead = readState[member.user_id];
    const lastRead = memberRead?.last_read;
    const lastReadTime = lastRead ? new Date(lastRead).getTime() : 0;
    const hasRead = lastReadTime >= messageTime;

    if (hasRead) readCount++;

    receipts.push({
      userId: member.user_id,
      name: member.user?.name || member.user_id,
      image: (member.user as any)?.image,
      readAt:
        hasRead && lastRead
          ? lastRead instanceof Date
            ? lastRead.toISOString()
            : String(lastRead)
          : null,
    });
  }

  let status: ReadStatus = "sent";
  if (readCount > 0 && readCount < totalOthers) status = "read_partial";
  else if (readCount === totalOthers) status = "read_all";

  return { status, receipts };
}
