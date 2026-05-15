import type { Inventory } from "@pin/contracts/entities";
import React from "react";
import { deleteAlert } from "src/shared/components/alerts";
import { useHasPermission } from "src/stores";
import * as DropdownMenu from "zeego/dropdown-menu";

interface InventoryDetailsMenuProps {
  trigger: React.ReactElement;
  inventory: Inventory;
  onOptionSelect: (action: string) => void;
  onDeleteInventory: () => void;
  disabled?: boolean;
}

const InventoryDetailsMenu = ({
  trigger,
  inventory,
  onOptionSelect,
  onDeleteInventory,
  disabled,
}: InventoryDetailsMenuProps) => {
  const canWrite = useHasPermission("inventory.write");
  const canDelete = useHasPermission("inventory.delete");
  const handleAction = (action: string) => {
    if (action === "delete") {
      deleteAlert("Inventory", onDeleteInventory);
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
              ios={{ name: "square.and.arrow.up", pointSize: 18 }}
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
                  ios={{ name: "pencil", pointSize: 18 }}
                  androidIconName="ic_menu_edit"
                />
                <DropdownMenu.ItemTitle>Edit details</DropdownMenu.ItemTitle>
              </DropdownMenu.Item>

              <DropdownMenu.Item
                key="edit-location"
                onSelect={() => handleAction("edit-location")}
              >
                <DropdownMenu.ItemIcon
                  ios={{ name: "pin", pointSize: 18 }}
                  androidIconName="ic_menu_mylocation"
                />
                <DropdownMenu.ItemTitle>Edit location</DropdownMenu.ItemTitle>
              </DropdownMenu.Item>
            </DropdownMenu.Group>

            <DropdownMenu.Separator />

            <DropdownMenu.Group>
              {inventory?.equipment ? (
                <DropdownMenu.Item
                  key="remove-equipment"
                  onSelect={() => handleAction("remove-equipment")}
                  destructive
                >
                  <DropdownMenu.ItemIcon
                    ios={{ name: "minus.circle", pointSize: 18 }}
                    androidIconName="ic_menu_close_clear_cancel"
                  />
                  <DropdownMenu.ItemTitle>
                    Remove linked equipment
                  </DropdownMenu.ItemTitle>
                </DropdownMenu.Item>
              ) : (
                <DropdownMenu.Item
                  key="link-equipment"
                  onSelect={() => handleAction("link-equipment")}
                >
                  <DropdownMenu.ItemIcon
                    ios={{ name: "wrench", pointSize: 18 }}
                    androidIconName="ic_menu_build"
                  />
                  <DropdownMenu.ItemTitle>
                    Link equipment
                  </DropdownMenu.ItemTitle>
                </DropdownMenu.Item>
              )}
            </DropdownMenu.Group>
          </>
        )}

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

export default InventoryDetailsMenu;
