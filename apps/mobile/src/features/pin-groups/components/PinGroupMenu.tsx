import React from "react";
import { deleteAlert } from "src/shared/components/alerts";
import { useHasPermission } from "src/stores";
import * as DropdownMenu from "zeego/dropdown-menu";

interface PinGroupMenuProps {
  trigger: React.ReactElement;
  onEdit: () => void;
  onDelete: () => void;
  disabled?: boolean;
  canDelete?: boolean;
}

const PinGroupMenu = ({
  trigger,
  onEdit,
  onDelete,
  disabled,
  canDelete: canDeleteProp = true,
}: PinGroupMenuProps) => {
  const canWrite = useHasPermission("pins.write");
  const hasDeletePermission = useHasPermission("pins.delete");
  const handleAction = (event: string) => {
    if (event === "delete") {
      deleteAlert("Group", onDelete);
      return;
    }

    if (event === "edit") {
      onEdit();
    }
  };

  if (disabled) {
    return trigger;
  }

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger>{trigger}</DropdownMenu.Trigger>

      <DropdownMenu.Content>
        {canWrite && (
          <DropdownMenu.Group>
            <DropdownMenu.Item key="edit" onSelect={() => handleAction("edit")}>
              <DropdownMenu.ItemIcon
                ios={{
                  name: "pencil",
                }}
                androidIconName="ic_menu_edit"
              />
              <DropdownMenu.ItemTitle>
                Edit title and description
              </DropdownMenu.ItemTitle>
            </DropdownMenu.Item>
          </DropdownMenu.Group>
        )}

        {hasDeletePermission && (
          <>
            <DropdownMenu.Separator />

            <DropdownMenu.Group>
              <DropdownMenu.Item
                key="delete"
                onSelect={() => handleAction("delete")}
                destructive
                disabled={!canDeleteProp}
              >
                <DropdownMenu.ItemIcon
                  ios={{
                    name: "trash",
                  }}
                  androidIconName="ic_menu_delete"
                />
                <DropdownMenu.ItemTitle>Delete group</DropdownMenu.ItemTitle>
              </DropdownMenu.Item>
            </DropdownMenu.Group>
          </>
        )}
      </DropdownMenu.Content>
    </DropdownMenu.Root>
  );
};

export default PinGroupMenu;
