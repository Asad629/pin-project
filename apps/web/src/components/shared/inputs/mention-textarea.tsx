"use client";

import { UserAvatar } from "@/components/shared/avatars/user-avatar";
import { Textarea } from "@/components/ui/textarea";
import { useUsers } from "@/components/users/hooks/use-users";
import { cn, getFullName } from "@/lib/utils";
import type { User } from "@pin/contracts/entities";
import { KeyboardEvent, useEffect, useRef, useState } from "react";

interface MentionTextareaProps {
  value: string;
  onChange: (value: string) => void;
  onMentionsChange: (mentionedIds: string[]) => void;
  placeholder?: string;
  maxLength?: number;
  disabled?: boolean;
  className?: string;
  onFocus?: () => void;
  onBlur?: () => void;
}

export function MentionTextarea({
  value,
  onChange,
  onMentionsChange,
  placeholder = "Write a note...",
  maxLength = 500,
  disabled = false,
  className,
  onFocus,
  onBlur,
}: MentionTextareaProps) {
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [mentionStart, setMentionStart] = useState<number | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { data: users = [] } = useUsers();

  const filteredUsers = users
    .filter((emp) =>
      getFullName(emp).toLowerCase().includes(searchQuery.toLowerCase()),
    )
    .slice(0, 5);

  // Extract mentioned user IDs from content
  useEffect(() => {
    const mentionRegex = /\{@\}\[([^\]]+)\]\(([^)]+)\)/g;
    const matches = [...value.matchAll(mentionRegex)];
    const mentionedIds = matches.map((match) => match[2]);
    onMentionsChange(mentionedIds);
  }, [value, onMentionsChange]);

  const handleChange = (newValue: string) => {
    onChange(newValue);

    const cursorPos = textareaRef.current?.selectionStart || 0;

    // Check if @ was just typed
    if (newValue[cursorPos - 1] === "@") {
      setMentionStart(cursorPos - 1);
      setSearchQuery("");
      setShowSuggestions(true);
      setSelectedIndex(0);
      return;
    }

    // If we're in mention mode, update search query
    if (mentionStart !== null && showSuggestions) {
      const textAfterMention = newValue.slice(mentionStart + 1, cursorPos);

      // Check if there's a space or newline - close suggestions
      if (textAfterMention.includes(" ") || textAfterMention.includes("\n")) {
        setShowSuggestions(false);
        setMentionStart(null);
        return;
      }

      setSearchQuery(textAfterMention);
    }
  };

  const insertMention = (user: User) => {
    if (mentionStart === null) return;

    const cursorPos = textareaRef.current?.selectionStart || 0;
    const beforeMention = value.slice(0, mentionStart);
    const afterCursor = value.slice(cursorPos);
    const mention = `{@}[${getFullName(user)}](${user.id})`;

    const newValue = beforeMention + mention + " " + afterCursor;
    onChange(newValue);

    // Set cursor position after the mention
    setTimeout(() => {
      const newCursorPos = mentionStart + mention.length + 1;
      textareaRef.current?.setSelectionRange(newCursorPos, newCursorPos);
      textareaRef.current?.focus();
    }, 0);

    setShowSuggestions(false);
    setMentionStart(null);
    setSearchQuery("");
    setSelectedIndex(0);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (!showSuggestions || filteredUsers.length === 0) return;

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setSelectedIndex((prev) =>
          prev < filteredUsers.length - 1 ? prev + 1 : prev,
        );
        break;
      case "ArrowUp":
        e.preventDefault();
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : 0));
        break;
      case "Enter":
        e.preventDefault();
        if (filteredUsers[selectedIndex]) {
          insertMention(filteredUsers[selectedIndex]);
        }
        break;
      case "Escape":
        setShowSuggestions(false);
        setMentionStart(null);
        break;
    }
  };

  return (
    <div className="relative">
      <Textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => handleChange(e.target.value)}
        onKeyDown={handleKeyDown}
        onFocus={onFocus}
        onBlur={onBlur}
        placeholder={placeholder}
        maxLength={maxLength}
        disabled={disabled}
        className={cn("min-h-20 resize-none", className)}
      />

      {showSuggestions && filteredUsers.length > 0 && (
        <div className="absolute bottom-full left-0 right-0 mb-1 bg-surface border rounded-lg shadow-lg max-h-48 overflow-y-auto z-50">
          {filteredUsers.map((user, index) => (
            <button
              key={user.id}
              type="button"
              onClick={() => insertMention(user)}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2 text-left hover:bg-muted/50 transition-colors",
                index === selectedIndex && "bg-muted",
              )}
            >
              <UserAvatar user={user} size={32} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">
                  {getFullName(user)}
                </p>
                <p className="text-xs text-muted-foreground truncate">
                  {user.departments?.[0]?.name}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
