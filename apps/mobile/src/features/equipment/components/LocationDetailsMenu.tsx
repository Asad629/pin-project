import type { LocationData } from "@pin/contracts/entities";
import React from "react";
import * as DropdownMenu from "zeego/dropdown-menu";

interface LocationDetailsMenuProps {
  trigger: React.ReactElement;
  location: LocationData;
  onOptionSelect: (action: string) => void;
  disabled?: boolean;
}

const LocationDetailsMenu = ({
  trigger,
  onOptionSelect,
  disabled,
}: LocationDetailsMenuProps) => {
  const handleAction = (action: string) => {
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

        <DropdownMenu.Separator />

        <DropdownMenu.Group>
          <DropdownMenu.Item
            key="emergency-contacts"
            onSelect={() => handleAction("emergency-contacts")}
          >
            <DropdownMenu.ItemIcon
              ios={{ name: "phone.badge.plus", pointSize: 18 }}
              androidIconName="ic_menu_call"
            />
            <DropdownMenu.ItemTitle>Emergency Contacts</DropdownMenu.ItemTitle>
          </DropdownMenu.Item>

          <DropdownMenu.Item key="edit" onSelect={() => handleAction("edit")}>
            <DropdownMenu.ItemIcon
              ios={{ name: "pencil", pointSize: 18 }}
              androidIconName="ic_menu_edit"
            />
            <DropdownMenu.ItemTitle>Edit</DropdownMenu.ItemTitle>
          </DropdownMenu.Item>
        </DropdownMenu.Group>
      </DropdownMenu.Content>
    </DropdownMenu.Root>
  );
};

export default LocationDetailsMenu;
