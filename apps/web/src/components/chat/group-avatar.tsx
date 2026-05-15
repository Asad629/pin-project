const AVATAR_COLOR = "#64748B";

import Image from "next/image";
import { useMemo } from "react";

import type { Channel } from "stream-chat";

interface GroupAvatarProps {
  channel: Channel;
  size?: number;
  excludeUserId?: string;
}

export function GroupAvatar({
  channel,
  size = 44,
  excludeUserId,
}: GroupAvatarProps) {
  const members = useMemo(() => {
    const memberList = Object.values(channel.state.members || {});
    return memberList
      .filter((member) =>
        excludeUserId ? member.user_id !== excludeUserId : true,
      )
      .slice(0, 4)
      .map((member) => ({
        id: member.user_id || "",
        name: member.user?.name || "User",
        image: (member.user as { image?: string } | undefined)?.image,
        initials: (member.user?.name || "U")
          .split(" ")
          .map((n: string) => n[0])
          .join("")
          .toUpperCase()
          .slice(0, 2),
      }));
  }, [channel, excludeUserId]);

  const fontSize =
    size <= 32 ? "text-[10px]" : size <= 44 ? "text-xs" : "text-sm";

  if (members.length === 0) {
    return (
      <div
        className="flex items-center justify-center bg-gray-600 text-white font-semibold rounded-full overflow-hidden"
        style={{ width: size, height: size }}
      >
        <span className={fontSize}>?</span>
      </div>
    );
  }

  if (members.length === 1) {
    return (
      <div
        className="flex items-center justify-center bg-gray-600 text-white font-semibold rounded-full overflow-hidden"
        style={{
          width: size,
          height: size,
          backgroundColor: AVATAR_COLOR,
        }}
      >
        {members[0].image ? (
          <Image
            src={members[0].image}
            alt={members[0].name}
            width={size}
            height={size}
            className="w-full h-full object-cover"
          />
        ) : (
          <span className={fontSize}>{members[0].initials}</span>
        )}
      </div>
    );
  }

  if (members.length === 2) {
    return (
      <div
        className="flex rounded-full overflow-hidden"
        style={{ width: size, height: size }}
      >
        {members.map((member) => (
          <div
            key={member.id}
            className="flex-1 flex items-center justify-center bg-gray-600 text-white font-semibold"
            style={{
              backgroundColor: AVATAR_COLOR,
            }}
          >
            {member.image ? (
              <Image
                src={member.image}
                alt={member.name}
                width={size}
                height={size}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className={fontSize}>{member.initials}</span>
            )}
          </div>
        ))}
      </div>
    );
  }

  if (members.length === 3) {
    return (
      <div
        className="grid grid-rows-2 rounded-full overflow-hidden"
        style={{ width: size, height: size }}
      >
        <div
          className="flex items-center justify-center text-white font-semibold"
          style={{
            backgroundColor: AVATAR_COLOR,
          }}
        >
          {members[0].image ? (
            <Image
              src={members[0].image}
              alt={members[0].name}
              width={size}
              height={size}
              className="w-full h-full object-cover"
            />
          ) : (
            <span className={fontSize}>{members[0].initials}</span>
          )}
        </div>
        <div className="grid grid-cols-2">
          {members.slice(1).map((member) => (
            <div
              key={member.id}
              className="flex items-center justify-center text-white font-semibold"
              style={{
                backgroundColor: AVATAR_COLOR,
              }}
            >
              {member.image ? (
                <Image
                  src={member.image}
                  alt={member.name}
                  width={size}
                  height={size}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className={fontSize}>{member.initials}</span>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 4 members
  return (
    <div
      className="grid grid-cols-2 grid-rows-2 rounded-full overflow-hidden"
      style={{ width: size, height: size }}
    >
      {members.map((member) => (
        <div
          key={member.id}
          className="flex items-center justify-center text-white font-semibold"
          style={{
            backgroundColor: AVATAR_COLOR,
          }}
        >
          {member.image ? (
            <Image
              src={member.image}
              alt={member.name}
              width={size}
              height={size}
              className="w-full h-full object-cover"
            />
          ) : (
            <span className={fontSize}>{member.initials}</span>
          )}
        </div>
      ))}
    </div>
  );
}
