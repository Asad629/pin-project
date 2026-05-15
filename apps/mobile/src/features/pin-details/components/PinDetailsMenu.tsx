import React from "react";
import { deleteAlert } from "src/shared/components/alerts";
import { useHasPermission, useIsIncidentsTeamMember } from "src/stores";
import * as DropdownMenu from "zeego/dropdown-menu";

interface PinDetails {
  id?: string;
  urgent?: boolean;
  title?: string;
  convertedToIncident?: {
    id: string;
  } | null;
  equipment?: {
    id: string;
    name: string;
    locationId?: string;
    location?: {
      id: string;
      name: string;
    };
  } | null;
  pinGroup?: {
    id: string;
    title: string;
  } | null;
  recurrenceId?: string | null;
  recurrence?: unknown;
  projects?: { id?: string; title: string }[];
}

interface PinDetailsMenuProps {
  trigger: React.ReactElement;
  pinDetails: PinDetails;
  onOptionSelect: (event: string) => void;
  onDeletePin: () => void;
  disabled?: boolean;
}

const PinDetailsMenu = ({
  trigger,
  pinDetails,
  onOptionSelect,
  onDeletePin,
  disabled,
}: PinDetailsMenuProps) => {
  const canWrite = useHasPermission("pins.write");
  const canDelete = useHasPermission("pins.delete");
  const isIncidentsTeamMember = useIsIncidentsTeamMember();

  const handleAction = (event: string) => {
    if (event === "delete") {
      deleteAlert("Pin", onDeletePin);
      return;
    }

    onOptionSelect(event);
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
              }}
              androidIconName="ic_menu_share"
            />
            <DropdownMenu.ItemTitle>Share pin</DropdownMenu.ItemTitle>
          </DropdownMenu.Item>
        </DropdownMenu.Group>

        {canWrite && (
          <>
            <DropdownMenu.Separator />

            <DropdownMenu.Group>
              <DropdownMenu.Item
                key="priority"
                onSelect={() => handleAction("priority")}
              >
                <DropdownMenu.ItemIcon
                  ios={{
                    name: pinDetails?.urgent
                      ? "exclamationmark.triangle.fill"
                      : "exclamationmark.triangle",
                  }}
                  androidIconName="ic_menu_warning"
                />
                <DropdownMenu.ItemTitle>
                  {pinDetails?.urgent
                    ? "Remove high priority"
                    : "Make high priority"}
                </DropdownMenu.ItemTitle>
              </DropdownMenu.Item>
            </DropdownMenu.Group>

            <DropdownMenu.Separator />

            <DropdownMenu.Group>
              {pinDetails?.equipment ? (
                <DropdownMenu.Item
                  key="remove-equipment"
                  onSelect={() => handleAction("remove-equipment")}
                  destructive
                >
                  <DropdownMenu.ItemIcon
                    ios={{
                      name: "minus.circle",
                    }}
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
                    ios={{
                      name: "wrench",
                    }}
                    androidIconName="ic_menu_build"
                  />
                  <DropdownMenu.ItemTitle>
                    Link equipment
                  </DropdownMenu.ItemTitle>
                </DropdownMenu.Item>
              )}
            </DropdownMenu.Group>

            <DropdownMenu.Separator />

            {!pinDetails?.recurrenceId && (
              <>
                <DropdownMenu.Group>
                  <DropdownMenu.Item
                    key="manage-group"
                    onSelect={() => handleAction("manage-group")}
                  >
                    <DropdownMenu.ItemIcon
                      ios={{
                        name: "folder",
                      }}
                      androidIconName="ic_menu_archive"
                    />
                    <DropdownMenu.ItemTitle>
                      {pinDetails?.pinGroup ? "Manage group" : "Add to group"}
                    </DropdownMenu.ItemTitle>
                  </DropdownMenu.Item>
                </DropdownMenu.Group>

                <DropdownMenu.Separator />
              </>
            )}

            {!pinDetails?.recurrenceId && (
              <DropdownMenu.Group>
                <DropdownMenu.Item
                  key="add-to-project"
                  onSelect={() => handleAction("add-to-project")}
                >
                  <DropdownMenu.ItemIcon
                    ios={{
                      name: "square.stack",
                    }}
                    androidIconName="ic_menu_agenda"
                  />
                  <DropdownMenu.ItemTitle>
                    {pinDetails?.projects && pinDetails.projects.length > 0
                      ? "Change project"
                      : "Add to project"}
                  </DropdownMenu.ItemTitle>
                </DropdownMenu.Item>
              </DropdownMenu.Group>
            )}

            <DropdownMenu.Separator />

            <DropdownMenu.Group>
              <DropdownMenu.Item
                key="edit-location"
                onSelect={() => handleAction("edit-location")}
                disabled={
                  !!(
                    pinDetails?.equipment?.locationId &&
                    pinDetails?.equipment?.location
                  )
                }
              >
                <DropdownMenu.ItemIcon
                  ios={{
                    name: "pin",
                  }}
                  androidIconName="ic_menu_mylocation"
                />
                <DropdownMenu.ItemTitle>Edit location</DropdownMenu.ItemTitle>
              </DropdownMenu.Item>

              <DropdownMenu.Item
                key="edit"
                onSelect={() => handleAction("edit")}
              >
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
          </>
        )}

        {canWrite &&
          !pinDetails?.recurrenceId &&
          !pinDetails?.recurrence &&
          isIncidentsTeamMember && (
            <>
              <DropdownMenu.Separator />
              <DropdownMenu.Group>
                <DropdownMenu.Item
                  key="mark-as-incident"
                  onSelect={() => handleAction("mark-as-incident")}
                  disabled={!!pinDetails?.convertedToIncident}
                  destructive
                >
                  <DropdownMenu.ItemIcon
                    ios={{
                      name: "exclamationmark.triangle",
                    }}
                    androidIconName="ic_menu_warning"
                  />
                  <DropdownMenu.ItemTitle>
                    Convert to incident
                  </DropdownMenu.ItemTitle>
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

export default PinDetailsMenu;
