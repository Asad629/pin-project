import type { User } from "@pin/contracts/entities";
import { useCallback, useMemo, useState } from "react";
import { Keyboard } from "react-native";
import type { DepartmentAction } from "shared/components/people/DepartmentHeaderWithActions";
import {
  deselectAllInDepartment,
  selectAllInDepartment,
} from "shared/components/people/followerSelectionUtils";

interface UseUserSelectionOptions {
  initialIds: string[];
  trackChanges?: boolean;
}

export function useUserSelection({
  initialIds,
  trackChanges = false,
}: UseUserSelectionOptions) {
  const [selectedUserIds, setSelectedUserIds] = useState<Set<string>>(
    () => new Set(initialIds),
  );
  const [savedUserIds, setSavedUserIds] = useState<Set<string>>(
    () => new Set(initialIds),
  );

  const unsavedChanges = useMemo(() => {
    if (!trackChanges) return false;
    if (selectedUserIds.size !== savedUserIds.size) return true;
    return ![...selectedUserIds].every((id) => savedUserIds.has(id));
  }, [trackChanges, selectedUserIds, savedUserIds]);

  const handleToggleUser = useCallback((user: User) => {
    Keyboard.dismiss();
    setSelectedUserIds((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(user.id)) {
        newSet.delete(user.id);
      } else {
        newSet.add(user.id);
      }
      return newSet;
    });
  }, []);

  const handleDepartmentAction = useCallback(
    (usersInDept: User[], action: DepartmentAction) => {
      setSelectedUserIds((prev) => {
        switch (action) {
          case "all":
            return selectAllInDepartment(usersInDept, prev);
          case "none":
            return deselectAllInDepartment(usersInDept, prev);
          default:
            return prev;
        }
      });
    },
    [],
  );

  const markSaved = useCallback(() => {
    setSavedUserIds(new Set(selectedUserIds));
  }, [selectedUserIds]);

  const syncFromExternal = useCallback(
    (ids: string[]) => {
      const newIds = new Set(ids);
      setSelectedUserIds((prev) => {
        if (trackChanges) {
          const currentSaved = savedUserIds;
          const isDirty =
            prev.size !== currentSaved.size ||
            ![...prev].every((id) => currentSaved.has(id));
          if (isDirty) return prev;
        }
        return newIds;
      });
      setSavedUserIds(newIds);
    },
    [trackChanges, savedUserIds],
  );

  return {
    selectedUserIds,
    setSelectedUserIds,
    savedUserIds,
    unsavedChanges,
    handleToggleUser,
    handleDepartmentAction,
    markSaved,
    syncFromExternal,
  };
}
