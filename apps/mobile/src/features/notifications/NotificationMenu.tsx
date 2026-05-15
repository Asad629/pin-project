import React from "react";
import * as DropdownMenu from "zeego/dropdown-menu";

interface NotificationMenuProps {
  onMarkAllAsRead?: () => void;
  onClearAll?: () => void;
  trigger: React.ReactElement;
  hasNotifications?: boolean;
  hasUnread?: boolean;
}

const NotificationMenu = ({
  onMarkAllAsRead,
  onClearAll,
  trigger,
  hasNotifications = true,
  hasUnread = true,
}: NotificationMenuProps) => {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger>{trigger}</DropdownMenu.Trigger>

      <DropdownMenu.Content>
        <DropdownMenu.Group>
          <DropdownMenu.Item
            key="markAllRead"
            onSelect={() => onMarkAllAsRead?.()}
            disabled={!hasUnread}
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

          <DropdownMenu.Item
            key="clearAll"
            onSelect={() => onClearAll?.()}
            disabled={!hasNotifications}
            destructive
          >
            <DropdownMenu.ItemIcon
              ios={{
                name: "trash",
                pointSize: 18,
              }}
              androidIconName="ic_menu_delete"
            />
            <DropdownMenu.ItemTitle>Clear all</DropdownMenu.ItemTitle>
          </DropdownMenu.Item>
        </DropdownMenu.Group>
      </DropdownMenu.Content>
    </DropdownMenu.Root>
  );
};

export default NotificationMenu;
