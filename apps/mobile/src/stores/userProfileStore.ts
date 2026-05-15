import type { User } from "@pin/contracts/entities";
import type { PermissionAction } from "@pin/contracts/roles";
import { create } from "zustand";
import { useShallow } from "zustand/react/shallow";
import { useDepartmentStore } from "./departmentStore";
import { useFiltersStore } from "./filtersStore";

interface UserProfileStore {
  userProfile: User | null;
  actions: {
    setUserProfile: (userProfile: User) => void;
    clearUserProfile: () => void;
  };
}

const useUserProfileStore = create<UserProfileStore>((set) => ({
  userProfile: null,

  actions: {
    setUserProfile: (userProfile: User) => {
      set({ userProfile });

      // Initialize department selection if empty using departments from server
      const departmentState = useDepartmentStore.getState();
      const userDepartments = userProfile.departments;

      if (
        userDepartments.length > 0 &&
        departmentState.departmentsSelection.length === 0
      ) {
        departmentState.actions.setDepartmentsSelection(userDepartments);
      }

      const filtersState = useFiltersStore.getState();
      const scope = userProfile.role.scope;
      filtersState.actions.initializeDefaultFilter(scope);
    },
    clearUserProfile: () => set({ userProfile: null }),
  },
}));

// For use in React components.
export const useUserProfile = () =>
  useUserProfileStore((state) => state.userProfile);
export const useUserProfileActions = () =>
  useUserProfileStore((state) => state.actions);

// Simple selectors for departments the user can see/filter by
export const useUserDepartments = () =>
  useUserProfileStore(
    useShallow((state) => {
      const userProfile = state.userProfile;
      if (!userProfile) return [];

      return userProfile.departments;
    }),
  );

export const useUserDepartmentIds = () =>
  useUserProfileStore(
    useShallow((state) => {
      const userProfile = state.userProfile;
      if (!userProfile) return [];

      return userProfile.departments.map((dept) => dept.id);
    }),
  );

export const usePermissions = () =>
  useUserProfileStore(
    useShallow((state) => state.userProfile?.role.permissions ?? []),
  );

export const useHasPermission = (perm: PermissionAction) =>
  useUserProfileStore(
    useShallow(
      (state) => state.userProfile?.role.permissions.includes(perm) ?? false,
    ),
  );

export const useScope = () =>
  useUserProfileStore(
    useShallow((state) => state.userProfile?.role.scope ?? "TEAMS"),
  );

export const useDefaultOwnership = () =>
  useUserProfileStore(
    useShallow(
      (state) => state.userProfile?.role.defaultOwnership ?? "assigned",
    ),
  ) as "assigned" | "following" | "team";

export const useIsIncidentsTeamMember = () =>
  useUserProfileStore(
    useShallow(
      (state) =>
        state.userProfile?.role.permissions.includes("incidents.read") ?? false,
    ),
  );

// For use outside React components (services, etc.)
export { useUserProfileStore };
