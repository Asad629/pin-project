import type { User } from "@pin/contracts/entities";

export function selectAllInDepartment(
  users: User[],
  selectedIds: Set<string>,
): Set<string> {
  const newIds = new Set(selectedIds);
  users.forEach((emp) => newIds.add(emp.id));
  return newIds;
}

export function selectManagersInDepartment(
  users: User[],
  selectedIds: Set<string>,
): Set<string> {
  const newIds = new Set(selectedIds);
  const managerIds = users
    .filter((u) => u.role.scope === "ALL")
    .map((u) => u.id);
  const nonManagerIds = users
    .filter((u) => u.role.scope !== "ALL")
    .map((u) => u.id);

  managerIds.forEach((id) => newIds.add(id));
  nonManagerIds.forEach((id) => newIds.delete(id));

  return newIds;
}

export function selectUsersInDepartment(
  users: User[],
  selectedIds: Set<string>,
): Set<string> {
  const newIds = new Set(selectedIds);
  const userIds = users
    .filter((u) => u.role.scope === "TEAMS")
    .map((u) => u.id);
  const managerIds = users
    .filter((u) => u.role.scope === "ALL")
    .map((u) => u.id);

  userIds.forEach((id) => newIds.add(id));
  managerIds.forEach((id) => newIds.delete(id));

  return newIds;
}

export function deselectAllInDepartment(
  users: User[],
  selectedIds: Set<string>,
): Set<string> {
  const newIds = new Set(selectedIds);
  users.forEach((emp) => newIds.delete(emp.id));
  return newIds;
}

export interface DepartmentSelectionState {
  totalCount: number;
  selectedCount: number;
  managerCount: number;
  selectedManagerCount: number;
  userCount: number;
  selectedUserCount: number;
  allSelected: boolean;
  noneSelected: boolean;
  allManagersSelected: boolean;
  allUsersSelected: boolean;
}

export function getDepartmentSelectionState(
  users: User[],
  selectedIds: Set<string>,
): DepartmentSelectionState {
  const totalCount = users.length;
  const selectedCount = users.filter((emp) => selectedIds.has(emp.id)).length;

  const managers = users.filter((u) => u.role.scope === "ALL");
  const regularUsers = users.filter((u) => u.role.scope === "TEAMS");

  const managerCount = managers.length;
  const userCount = regularUsers.length;

  const selectedManagerCount = managers.filter((emp) =>
    selectedIds.has(emp.id),
  ).length;
  const selectedUserCount = regularUsers.filter((emp) =>
    selectedIds.has(emp.id),
  ).length;

  const allSelected = totalCount > 0 && selectedCount === totalCount;
  const noneSelected = selectedCount === 0;
  const allManagersSelected =
    managerCount > 0 && selectedManagerCount === managerCount;
  const allUsersSelected = userCount > 0 && selectedUserCount === userCount;

  return {
    totalCount,
    selectedCount,
    managerCount,
    selectedManagerCount,
    userCount,
    selectedUserCount,
    allSelected,
    noneSelected,
    allManagersSelected,
    allUsersSelected,
  };
}

export function getSelectionStateText(state: DepartmentSelectionState): string {
  return `${state.selectedCount} of ${state.totalCount} selected`;
}
