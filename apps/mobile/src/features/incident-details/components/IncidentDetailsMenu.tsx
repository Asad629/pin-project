import type { IncidentStatus } from "@pin/contracts/incidents";
import React from "react";
import { useHasPermission } from "src/stores";
import * as DropdownMenu from "zeego/dropdown-menu";

interface IncidentDetails {
  id?: string;
  status?: IncidentStatus;
  equipment?: {
    id: string;
    name: string;
    locationId?: string;
    location?: {
      id: string;
      name: string;
    };
  } | null;
}

interface IncidentDetailsMenuProps {
  trigger: React.ReactElement;
  incidentDetails: IncidentDetails;
  onOptionSelect: (event: string) => void;
  disabled?: boolean;
}

const IncidentDetailsMenu = ({
  trigger,
  incidentDetails,
  onOptionSelect,
  disabled,
}: IncidentDetailsMenuProps) => {
  const canWrite = useHasPermission("incidents.write");

  if (disabled) {
    return trigger;
  }

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger>{trigger}</DropdownMenu.Trigger>

      <DropdownMenu.Content>
        <DropdownMenu.Group>
          <DropdownMenu.Item
            key="share"
            onSelect={() => onOptionSelect("share")}
          >
            <DropdownMenu.ItemIcon
              ios={{ name: "square.and.arrow.up" }}
              androidIconName="ic_menu_share"
            />
            <DropdownMenu.ItemTitle>Share</DropdownMenu.ItemTitle>
          </DropdownMenu.Item>
        </DropdownMenu.Group>

        <DropdownMenu.Separator />

        <DropdownMenu.Group>
          <DropdownMenu.Item key="edit" onSelect={() => onOptionSelect("edit")}>
            <DropdownMenu.ItemIcon
              ios={{ name: "pencil" }}
              androidIconName="ic_menu_edit"
            />
            <DropdownMenu.ItemTitle>
              Edit title and description
            </DropdownMenu.ItemTitle>
          </DropdownMenu.Item>
        </DropdownMenu.Group>

        {canWrite && (
          <>
            <DropdownMenu.Separator />

            <DropdownMenu.Group>
              <DropdownMenu.Item
                key="edit-location"
                onSelect={() => onOptionSelect("edit-location")}
                disabled={
                  !!(
                    incidentDetails?.equipment?.locationId &&
                    incidentDetails?.equipment?.location
                  )
                }
              >
                <DropdownMenu.ItemIcon
                  ios={{ name: "pin" }}
                  androidIconName="ic_menu_mylocation"
                />
                <DropdownMenu.ItemTitle>Edit location</DropdownMenu.ItemTitle>
              </DropdownMenu.Item>
            </DropdownMenu.Group>

            <DropdownMenu.Separator />

            <DropdownMenu.Group>
              {incidentDetails?.equipment ? (
                <DropdownMenu.Item
                  key="remove-equipment"
                  onSelect={() => onOptionSelect("remove-equipment")}
                  destructive
                >
                  <DropdownMenu.ItemIcon
                    ios={{ name: "minus.circle" }}
                    androidIconName="ic_menu_close_clear_cancel"
                  />
                  <DropdownMenu.ItemTitle>
                    Remove linked equipment
                  </DropdownMenu.ItemTitle>
                </DropdownMenu.Item>
              ) : (
                <DropdownMenu.Item
                  key="link-equipment"
                  onSelect={() => onOptionSelect("link-equipment")}
                >
                  <DropdownMenu.ItemIcon
                    ios={{ name: "wrench" }}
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

        <DropdownMenu.Separator />

        <DropdownMenu.Group>
          <DropdownMenu.Item
            key="view-logs"
            onSelect={() => onOptionSelect("view-logs")}
          >
            <DropdownMenu.ItemIcon
              ios={{ name: "list.bullet.rectangle" }}
              androidIconName="ic_menu_recent_history"
            />
            <DropdownMenu.ItemTitle>View logs</DropdownMenu.ItemTitle>
          </DropdownMenu.Item>
        </DropdownMenu.Group>
      </DropdownMenu.Content>
    </DropdownMenu.Root>
  );
};

export default IncidentDetailsMenu;
