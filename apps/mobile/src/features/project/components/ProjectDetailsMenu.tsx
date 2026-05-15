import type { Project } from "@pin/contracts/entities";
import { useRouter } from "expo-router";
import React from "react";
import { deleteAlert } from "src/shared/components/alerts";
import * as DropdownMenu from "zeego/dropdown-menu";

interface ProjectDetailsMenuProps {
  trigger: React.ReactElement;
  project: Project;
  onOptionSelect: (action: string) => void;
  onDeleteProject: () => void;
  disabled?: boolean;
}

const ProjectDetailsMenu = ({
  project,
  trigger,
  onOptionSelect,
  onDeleteProject,
  disabled,
}: ProjectDetailsMenuProps) => {
  const router = useRouter();

  const handleAction = (action: string) => {
    if (action === "delete") {
      deleteAlert("Project", onDeleteProject);
      return;
    }

    if (action === "view-logs") {
      router.push(`/projects/${project.id}/logs`);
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
              ios={{ name: "pencil", pointSize: 18 }}
              androidIconName="ic_menu_edit"
            />
            <DropdownMenu.ItemTitle>Edit project</DropdownMenu.ItemTitle>
          </DropdownMenu.Item>
          <DropdownMenu.Item
            key="view-edit-followers"
            onSelect={() => handleAction("view-edit-followers")}
          >
            <DropdownMenu.ItemIcon
              ios={{ name: "person.2", pointSize: 18 }}
              androidIconName="ic_menu_share"
            />
            <DropdownMenu.ItemTitle>View/edit followers</DropdownMenu.ItemTitle>
          </DropdownMenu.Item>
          {project.status === "ACTIVE" ? (
            <DropdownMenu.Item
              key="complete"
              onSelect={() => handleAction("complete")}
            >
              <DropdownMenu.ItemIcon
                ios={{ name: "checkmark.circle", pointSize: 18 }}
                androidIconName="ic_menu_agenda"
              />
              <DropdownMenu.ItemTitle>Complete</DropdownMenu.ItemTitle>
            </DropdownMenu.Item>
          ) : (
            <DropdownMenu.Item
              key="reopen"
              onSelect={() => handleAction("reopen")}
            >
              <DropdownMenu.ItemIcon
                ios={{ name: "arrow.uturn.backward", pointSize: 18 }}
                androidIconName="ic_menu_revert"
              />
              <DropdownMenu.ItemTitle>Reopen</DropdownMenu.ItemTitle>
            </DropdownMenu.Item>
          )}
        </DropdownMenu.Group>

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
      </DropdownMenu.Content>
    </DropdownMenu.Root>
  );
};

export default ProjectDetailsMenu;
