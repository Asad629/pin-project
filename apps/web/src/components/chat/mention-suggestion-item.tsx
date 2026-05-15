"use client";

import Image from "next/image";
import React, { useCallback, useLayoutEffect, useRef } from "react";
import { useMessageComposer } from "stream-chat-react";

interface SuggestionItemProps {
  component: React.ComponentType<{ entity: unknown; focused: boolean }>;
  item: {
    id: string;
    name?: string;
    image?: string;
    departmentColor?: string;
    departmentName?: string;
    [key: string]: unknown;
  };
  focused: boolean;
  className?: string;
  onMouseEnter?: () => void;
}

export const CustomSuggestionItem = React.forwardRef<
  HTMLButtonElement,
  SuggestionItemProps
>(function CustomSuggestionItem({ item, focused, onMouseEnter }, innerRef) {
  const { textComposer } = useMessageComposer();
  const containerRef = useRef<HTMLLIElement>(null);

  const handleSelect = useCallback(() => {
    (textComposer as any).handleSelect(item);
  }, [item, textComposer]);

  useLayoutEffect(() => {
    if (!focused) return;
    containerRef.current?.scrollIntoView({
      behavior: "instant",
      block: "nearest",
    });
  }, [focused]);

  // For @ user mentions — render avatar + name + department
  if ("id" in item && !("native" in item) && !("description" in item)) {
    const initials = (item.name || "?")
      .split(" ")
      .map((w) => w[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);

    return (
      <li
        ref={containerRef}
        className={`str-chat__suggestion-list-item ${
          focused ? "str-chat__suggestion-item--selected" : ""
        }`}
        onMouseEnter={onMouseEnter}
      >
        <button onClick={handleSelect} ref={innerRef} type="button">
          <div className="flex items-center gap-3 py-0.5">
            {item.image ? (
              <Image
                src={item.image}
                alt={item.name || ""}
                width={32}
                height={32}
                className="w-8 h-8 rounded-full object-cover shrink-0"
              />
            ) : (
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-white text-xs font-semibold"
                style={{
                  backgroundColor: (item.departmentColor as string) || "#888",
                }}
              >
                {initials}
              </div>
            )}
            <div className="flex flex-col min-w-0">
              <span className="text-sm font-semibold text-foreground truncate">
                {item.name || item.id}
              </span>
              {item.departmentName && (
                <span className="text-xs text-muted-foreground truncate">
                  {item.departmentName as string}
                </span>
              )}
            </div>
          </div>
        </button>
      </li>
    );
  }

  // For non-user items (commands, emojis) — use default rendering
  return (
    <li
      ref={containerRef}
      className={`str-chat__suggestion-list-item ${
        focused ? "str-chat__suggestion-item--selected" : ""
      }`}
      onMouseEnter={onMouseEnter}
    >
      <button
        onClick={handleSelect}
        ref={innerRef}
        type="button"
        onKeyDown={(event) => {
          if (event.key === "Enter") handleSelect();
        }}
      >
        {"native" in item && typeof item.native === "string" ? (
          <span>
            {item.native} {item.name as string}
          </span>
        ) : "description" in item ? (
          <span>
            <strong>/{item.name as string}</strong> {item.description as string}
          </span>
        ) : (
          <span>{item.name || item.id}</span>
        )}
      </button>
    </li>
  );
});
