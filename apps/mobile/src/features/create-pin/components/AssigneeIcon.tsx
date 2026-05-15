import React from "react";
import { DepartmentIcon, UserAvatar } from "shared/components";
import type { PinAssignee } from "src/stores/newPinStore";

interface AssigneeIconProps {
  assignee: PinAssignee | null;
}

const AssigneeIcon = ({ assignee }: AssigneeIconProps) => {
  if (!assignee) return null;

  if (assignee.department) {
    return <DepartmentIcon department={assignee.department} />;
  }

  if (assignee.user) {
    return (
      <UserAvatar
        user={assignee.user}
        department={assignee.assignedToDepartment}
      />
    );
  }

  return null;
};

export default AssigneeIcon;
