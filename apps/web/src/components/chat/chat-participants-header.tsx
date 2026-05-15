"use client";

import { ChevronRight, Users } from "lucide-react";
import Image from "next/image";
import type { ReactNode } from "react";
import type { Channel as ChannelType } from "stream-chat";
import { ChannelMembersDialog } from "./channel-members-dialog";

const AVATAR_COLOR = "#64748B";

export interface HeaderMember {
  name: string;
  image?: string;
}

interface ChatParticipantsHeaderProps {
  channel: ChannelType;
  members: HeaderMember[];
  memberCount: number;
  rightElement?: ReactNode;
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function ChatParticipantsHeader({
  channel,
  members,
  memberCount,
  rightElement,
}: ChatParticipantsHeaderProps) {
  const visibleMembers = members.slice(0, 5);

  return (
    <div className="flex items-center px-4 py-2.5 border-b bg-surface gap-3">
      <ChannelMembersDialog channel={channel}>
        <button className="flex flex-1 items-center gap-2.5 hover:opacity-80 transition-opacity">
          {visibleMembers.length > 0 ? (
            <div className="flex items-center">
              {visibleMembers.map((member, index) => (
                <div
                  key={index}
                  className="relative"
                  style={{
                    marginLeft: index === 0 ? 0 : -8,
                    zIndex: visibleMembers.length - index,
                  }}
                >
                  {member.image ? (
                    <Image
                      src={member.image}
                      alt={member.name}
                      width={30}
                      height={30}
                      className="rounded-full border-2 border-white object-cover"
                      style={{ width: 30, height: 30 }}
                    />
                  ) : (
                    <div
                      className="w-[30px] h-[30px] rounded-full flex items-center justify-center text-white text-[10px] font-semibold border-2 border-white"
                      style={{ backgroundColor: AVATAR_COLOR }}
                    >
                      {getInitials(member.name)}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="w-[30px] h-[30px] rounded-full bg-muted flex items-center justify-center">
              <Users className="h-4 w-4 text-muted-foreground" />
            </div>
          )}

          <div className="flex flex-col items-start">
            <span className="text-[13px] font-medium text-foreground">
              {memberCount} {memberCount === 1 ? "participant" : "participants"}
            </span>
          </div>

          <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/70" />
        </button>
      </ChannelMembersDialog>

      {rightElement}
    </div>
  );
}
