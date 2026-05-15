import type { Equipment } from "@pin/contracts/entities";
import React from "react";
import { deleteAlert } from "src/shared/components/alerts";
import { useHasPermission } from "src/stores";
import * as DropdownMenu from "zeego/dropdown-menu";

interface EquipmentDetailsMenuProps {
  trigger: React.ReactElement;
  equipment: Equipment;
  onOptionSelect: (action: string) => void;
  onDeleteEquipment: () => void;
  disabled?: boolean;
}

const EquipmentDetailsMenu = ({
  trigger,
  onOptionSelect,
  onDeleteEquipment,
  disabled,
}: EquipmentDetailsMenuProps) => {
  const canWrite = useHasPermission("equipment.write");
  const canDelete = useHasPermission("equipment.delete");
  const handleAction = (action: string) => {
    if (action === "delete") {
      deleteAlert("Equipment", onDeleteEquipment);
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
          <DropdownMenu.Item key="share" onSelect={() => handleAction("share")}>
            <DropdownMenu.ItemIcon
              ios={{
                name: "square.and.arrow.up",
                pointSize: 18,
              }}
              androidIconName="ic_menu_share"
            />
            <DropdownMenu.ItemTitle>Share</DropdownMenu.ItemTitle>
          </DropdownMenu.Item>
        </DropdownMenu.Group>

        {canWrite && (
          <>
            <DropdownMenu.Separator />

            <DropdownMenu.Group>
              <DropdownMenu.Item
                key="edit-details"
                onSelect={() => handleAction("edit-details")}
              >
                <DropdownMenu.ItemIcon
                  ios={{
                    name: "pencil",
                    pointSize: 18,
                  }}
                  androidIconName="ic_menu_edit"
                />
                <DropdownMenu.ItemTitle>Edit details</DropdownMenu.ItemTitle>
              </DropdownMenu.Item>

              <DropdownMenu.Item
                key="edit-location"
                onSelect={() => handleAction("edit-location")}
              >
                <DropdownMenu.ItemIcon
                  ios={{
                    name: "pin",
                    pointSize: 18,
                  }}
                  androidIconName="ic_menu_mylocation"
                />
                <DropdownMenu.ItemTitle>Edit location</DropdownMenu.ItemTitle>
              </DropdownMenu.Item>
            </DropdownMenu.Group>
          </>
        )}

        <DropdownMenu.Separator />

        <DropdownMenu.Group>
          <DropdownMenu.Item
            key="view-logs"
            onSelect={() => handleAction("view-logs")}
          >
            <DropdownMenu.ItemIcon
              ios={{
                name: "list.bullet.rectangle",
                pointSize: 18,
              }}
              androidIconName="ic_menu_recent_history"
            />
            <DropdownMenu.ItemTitle>View logs</DropdownMenu.ItemTitle>
          </DropdownMenu.Item>
        </DropdownMenu.Group>

        {canDelete && (
          <>
            <DropdownMenu.Separator />

            <DropdownMenu.Group>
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
            </DropdownMenu.Group>
          </>
        )}
      </DropdownMenu.Content>
    </DropdownMenu.Root>
  );
};

export default EquipmentDetailsMenu;
