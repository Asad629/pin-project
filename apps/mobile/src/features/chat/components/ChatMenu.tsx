import React from "react";
import * as DropdownMenu from "zeego/dropdown-menu";

interface ChatMenuProps {
  onMarkAllAsRead?: () => void;
  onArchivedPress?: () => void;
  onUnreadToggle?: () => void;
  trigger: React.ReactElement;
  markAllAsReadDisabled?: boolean;
  unreadOnly?: boolean;
}

const ChatMenu = ({
  onMarkAllAsRead,
  onArchivedPress,
  onUnreadToggle,
  trigger,
  markAllAsReadDisabled,
  unreadOnly,
}: ChatMenuProps) => {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger>{trigger}</DropdownMenu.Trigger>

      <DropdownMenu.Content>
        <DropdownMenu.Group>
          {onUnreadToggle && (
            <DropdownMenu.CheckboxItem
              key="unreadOnly"
              value={unreadOnly ? "on" : "off"}
              onValueChange={() => onUnreadToggle()}
            >
              <DropdownMenu.ItemIcon
                ios={{
                  name: "envelope.badge",
                  pointSize: 18,
                }}
                androidIconName="ic_menu_mail"
              />
              <DropdownMenu.ItemTitle>Unread Only</DropdownMenu.ItemTitle>
            </DropdownMenu.CheckboxItem>
          )}
          <DropdownMenu.Item
            key="markAllRead"
            onSelect={() => onMarkAllAsRead?.()}
            disabled={markAllAsReadDisabled}
          >
            <DropdownMenu.ItemIcon
              ios={{
                name: "checkmark.circle",
                pointSize: 18,
              }}
              androidIconName="ic_menu_done_all"
            />
            <DropdownMenu.ItemTitle>Mark all as read</DropdownMenu.ItemTitle>
          </DropdownMenu.Item>
        </DropdownMenu.Group>

        {onArchivedPress && (
          <DropdownMenu.Group>
            <DropdownMenu.Item
              key="archived"
              onSelect={() => onArchivedPress()}
            >
              <DropdownMenu.ItemIcon
                ios={{
                  name: "archivebox",
                  pointSize: 18,
                }}
                androidIconName="ic_menu_archive"
              />
              <DropdownMenu.ItemTitle>Archived</DropdownMenu.ItemTitle>
            </DropdownMenu.Item>
          </DropdownMenu.Group>
        )}
      </DropdownMenu.Content>
    </DropdownMenu.Root>
  );
};

export default ChatMenu;
