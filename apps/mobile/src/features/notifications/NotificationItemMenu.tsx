import React from "react";
import * as DropdownMenu from "zeego/dropdown-menu";

interface NotificationItemMenuProps {
  onMarkAsRead?: () => void;
  onMarkAsUnread?: () => void;
  onDelete?: () => void;
  trigger: React.ReactElement;
  disabled?: boolean;
  isRead: boolean;
}

const NotificationItemMenu = ({
  onMarkAsRead,
  onMarkAsUnread,
  onDelete,
  trigger,
  disabled,
  isRead,
}: NotificationItemMenuProps) => {
  if (disabled) {
    return trigger;
  }

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger>{trigger}</DropdownMenu.Trigger>

      <DropdownMenu.Content>
        <DropdownMenu.Group>
          <DropdownMenu.Item
            key={isRead ? "markAsUnread" : "markAsRead"}
            onSelect={() => (isRead ? onMarkAsUnread?.() : onMarkAsRead?.())}
          >
            <DropdownMenu.ItemIcon
              ios={{
                name: isRead ? "circle" : "checkmark.circle",
                pointSize: 18,
              }}
              androidIconName={
                isRead ? "ic_menu_radio_button_unchecked" : "ic_menu_done"
              }
            />
            <DropdownMenu.ItemTitle>
              {isRead ? "Mark as unread" : "Mark as read"}
            </DropdownMenu.ItemTitle>
          </DropdownMenu.Item>

          <DropdownMenu.Item
            key="delete"
            onSelect={() => onDelete?.()}
            destructive
          >
            <DropdownMenu.ItemIcon
              ios={{
                name: "trash",
                pointSize: 18,
              }}
              androidIconName="ic_menu_delete"
            />
            <DropdownMenu.ItemTitle>Delete</DropdownMenu.ItemTitle>
          </DropdownMenu.Item>
        </DropdownMenu.Group>
      </DropdownMenu.Content>
    </DropdownMenu.Root>
  );
};

export default NotificationItemMenu;
