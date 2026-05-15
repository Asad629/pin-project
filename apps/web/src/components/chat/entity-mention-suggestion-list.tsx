"use client";

import { useUsers } from "@/components/users/hooks/use-users";
import { getFullName } from "@/lib/utils";
import type { User } from "@pin/contracts/entities";
import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { toast } from "sonner";
import type { SuggestionListProps } from "stream-chat-react";
import {
  SuggestionList,
  useMessageComposer,
  useStateStore,
} from "stream-chat-react";

interface EntityMentionSuggestionListProps extends SuggestionListProps {
  channelMemberIds: Set<string>;
  entityId: string;
  entityType: "pin" | "incident";
  followers?: Array<{ id: string }>;
  updateFollowers?: (params: Record<string, unknown>) => Promise<unknown>;
}

const textComposerStateSelector = (state: Record<string, unknown>) => ({
  suggestions: state.suggestions as
    | { trigger: string; query: string; searchSource: unknown }
    | undefined,
});

export function EntityMentionSuggestionList({
  channelMemberIds,
  entityId,
  entityType,
  followers,
  updateFollowers,
  ...suggestionListProps
}: EntityMentionSuggestionListProps) {
  const { textComposer } = useMessageComposer();
  const result = useStateStore(textComposer.state, textComposerStateSelector);
  const suggestions = result?.suggestions;

  const { data: users = [] } = useUsers();
  const [focusedIndex, setFocusedIndex] = useState(0);
  const [containerEl, setContainerEl] = useState<HTMLDivElement | null>(null);
  const [prevQuery, setPrevQuery] = useState(suggestions?.query);

  if (prevQuery !== suggestions?.query) {
    setPrevQuery(suggestions?.query);
    setFocusedIndex(0);
  }

  useEffect(() => {
    if (!suggestions || !containerEl) return;
    const handleClick = (event: MouseEvent) => {
      if (containerEl.contains(event.target as Node)) return;
      textComposer.closeSuggestions();
    };
    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, [suggestions, containerEl, textComposer]);

  if (!suggestions || suggestions.trigger !== "@") {
    return <SuggestionList {...suggestionListProps} />;
  }

  const query = (suggestions.query || "").toLowerCase();

  const filtered = users.filter((emp) => {
    const fullName = getFullName(emp).toLowerCase();
    return fullName.includes(query);
  });

  const inChat = filtered.filter((emp) => channelMemberIds.has(emp.id));
  const others = filtered.filter((emp) => !channelMemberIds.has(emp.id));
  const allItems = [...inChat, ...others];

  if (allItems.length === 0) return null;

  const handleSelect = async (emp: User, isMember: boolean) => {
    if (!isMember && updateFollowers) {
      const followerIds = (followers || []).map((f) => f.id);
      if (!followerIds.includes(emp.id)) {
        const newFollowerIds = [...followerIds, emp.id];
        const params =
          entityType === "pin"
            ? { pinId: entityId, followerIds: newFollowerIds }
            : { incidentId: entityId, followerIds: newFollowerIds };
        try {
          await updateFollowers(params);
          toast.success(`${getFullName(emp)} added as follower`);
        } catch {
          toast.error(`Failed to add ${getFullName(emp)} as follower`);
          return;
        }
      }
    }

    (textComposer as any).handleSelect({
      id: emp.id,
      name: getFullName(emp),
      image: emp.profilePicture || undefined,
    });
  };

  return (
    <div className="str-chat__suggestion-list-container" ref={setContainerEl}>
      <ul
        className="str-chat__suggestion-list str-chat__suggestion-list--react"
        style={{ maxHeight: 300, overflowY: "auto" }}
      >
        {inChat.length > 0 && (
          <>
            <li className="px-3 py-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              In this chat
            </li>
            {inChat.map((emp, i) => (
              <MentionItem
                key={emp.id}
                user={emp}
                focused={focusedIndex === i}
                onSelect={() => handleSelect(emp, true)}
                onMouseEnter={() => setFocusedIndex(i)}
              />
            ))}
          </>
        )}
        {others.length > 0 && (
          <>
            <li className="px-3 py-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Others
            </li>
            {others.map((emp, i) => (
              <MentionItem
                key={emp.id}
                user={emp}
                focused={focusedIndex === inChat.length + i}
                onSelect={() => handleSelect(emp, false)}
                onMouseEnter={() => setFocusedIndex(inChat.length + i)}
              />
            ))}
          </>
        )}
      </ul>
    </div>
  );
}

interface MentionItemProps {
  user: User;
  focused: boolean;
  onSelect: () => void;
  onMouseEnter: () => void;
}

function MentionItem({
  user,
  focused,
  onSelect,
  onMouseEnter,
}: MentionItemProps) {
  const ref = useRef<HTMLLIElement>(null);
  const fullName = getFullName(user);
  const initials = fullName
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  useLayoutEffect(() => {
    if (focused) {
      ref.current?.scrollIntoView({ behavior: "instant", block: "nearest" });
    }
  }, [focused]);

  return (
    <li
      ref={ref}
      className={`str-chat__suggestion-list-item ${
        focused ? "str-chat__suggestion-item--selected" : ""
      }`}
      onMouseEnter={onMouseEnter}
    >
      <button onClick={onSelect} type="button" className="w-full text-left">
        <div className="flex items-center gap-3 py-0.5">
          {user.profilePicture ? (
            <Image
              src={user.profilePicture}
              alt={fullName}
              width={32}
              height={32}
              className="w-8 h-8 rounded-full object-cover shrink-0"
            />
          ) : (
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-white text-xs font-semibold"
              style={{
                backgroundColor: user.departments?.[0]?.color || "#888",
              }}
            >
              {initials}
            </div>
          )}
          <div className="flex flex-col min-w-0">
            <span className="text-sm font-semibold text-foreground truncate">
              {fullName}
            </span>
            {user.departments?.[0]?.name && (
              <span className="text-xs text-muted-foreground truncate">
                {user.departments[0].name}
              </span>
            )}
          </div>
        </div>
      </button>
    </li>
  );
}
