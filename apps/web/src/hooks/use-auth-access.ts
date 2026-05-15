import { useAuthStore } from "@/lib/stores";
import type {
  PermissionAction,
  RoleDefaultOwnership,
} from "@pin/contracts/roles";
import { useShallow } from "zustand/react/shallow";

const EMPTY_PERMISSIONS: PermissionAction[] = [];

export function usePermissions() {
  return useAuthStore(
    useShallow((state) => state.user?.role?.permissions ?? EMPTY_PERMISSIONS),
  );
}

export function useHasPermission(permission: PermissionAction) {
  return useAuthStore(
    (state) => state.user?.role?.permissions?.includes(permission) ?? false,
  );
}

export function useScope() {
  return useAuthStore((state) => state.user?.role?.scope ?? "TEAMS");
}

export function useDefaultOwnership(): RoleDefaultOwnership {
  return useAuthStore((state) => {
    const role = state.user?.role;
    const value = role?.defaultOwnership ?? "assigned";
    if (value === "team" && role?.scope === "OWN") return "assigned";
    return value;
  });
}

export function useHasIncidentAccess() {
  return useHasPermission("incidents.read");
}
