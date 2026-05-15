import type { Media } from "@pin/contracts/entities";
import React from "react";
import { deleteAlert } from "src/shared/components/alerts";
import * as DropdownMenu from "zeego/dropdown-menu";

interface DocumentsMenuProps {
  trigger: React.ReactElement;
  document: Media;
  onOptionSelect: (action: string) => void;
  onDeleteDocument: () => void;
  disabled?: boolean;
  canEdit: Boolean;
}

const DocumentsMenu = ({
  trigger,
  onOptionSelect,
  onDeleteDocument,
  disabled,
  canEdit,
}: DocumentsMenuProps) => {
  const handleAction = (action: string) => {
    if (action === "delete") {
      deleteAlert("Document", onDeleteDocument);
      return;
    }

    onOptionSelect(action);
  };

  if (disabled) {
    return trigger;
  }

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger>{trigger}</DropdownMenu.Trigger>
      <DropdownMenu.Content>
        <DropdownMenu.Group>
          <DropdownMenu.Item
            key="download"
            onSelect={() => handleAction("download")}
          >
            <DropdownMenu.ItemIcon
              ios={{ name: "arrow.down.circle", pointSize: 18 }}
              androidIconName="stat_sys_download"
            />
            <DropdownMenu.ItemTitle>Download</DropdownMenu.ItemTitle>
          </DropdownMenu.Item>

          <DropdownMenu.Item key="share" onSelect={() => handleAction("share")}>
            <DropdownMenu.ItemIcon
              ios={{ name: "square.and.arrow.up", pointSize: 18 }}
              androidIconName="ic_menu_share"
            />
            <DropdownMenu.ItemTitle>Share</DropdownMenu.ItemTitle>
          </DropdownMenu.Item>

          {canEdit && (
            <DropdownMenu.Item
              key="manage"
              onSelect={() => handleAction("manage")}
            >
              <DropdownMenu.ItemIcon
                ios={{ name: "person.badge.plus", pointSize: 18 }}
                androidIconName="ic_menu_add"
              />
              <DropdownMenu.ItemTitle>Manage</DropdownMenu.ItemTitle>
            </DropdownMenu.Item>
          )}

          {canEdit && (
            <DropdownMenu.Item
              key="delete"
              onSelect={() => handleAction("delete")}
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
          )}
        </DropdownMenu.Group>
      </DropdownMenu.Content>
    </DropdownMenu.Root>
  );
};

export default DocumentsMenu;
