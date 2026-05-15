import React from "react";
import { deleteAlert } from "src/shared/components/alerts";
import * as DropdownMenu from "zeego/dropdown-menu";

interface ProjectDetailsMenuProps {
  trigger: React.ReactElement;
  onOptionSelect: (action: string) => void;
  onDeleteCategory: () => void;
  disabled?: boolean;
}

const CategoryManageMenu = ({
  trigger,
  onOptionSelect,
  onDeleteCategory,
  disabled,
}: ProjectDetailsMenuProps) => {
  const handleAction = (action: string) => {
    if (action === "delete") {
      deleteAlert("Category", onDeleteCategory);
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
          <DropdownMenu.Item key="edit" onSelect={() => handleAction("edit")}>
            <DropdownMenu.ItemIcon
              ios={{
                name: "pencil",
                pointSize: 18,
              }}
              androidIconName="ic_menu_edit"
            />
            <DropdownMenu.ItemTitle>Edit</DropdownMenu.ItemTitle>
          </DropdownMenu.Item>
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
      </DropdownMenu.Content>
    </DropdownMenu.Root>
  );
};

export default CategoryManageMenu;
