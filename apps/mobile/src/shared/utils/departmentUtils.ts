import type { Department, User } from "@pin/contracts/entities";

interface SortResult {
  sortedDepartments: Department[];
  lastRelevantIndex: number;
}

export const sortDepartmentsByRelevance = (
  departments: Department[] | null | undefined,
  userProfile: User | null | undefined,
): SortResult => {
  if (!departments || !userProfile) {
    return { sortedDepartments: departments || [], lastRelevantIndex: -1 };
  }

  const userDeptIds = userProfile.departments.map(
    (dept: Department) => dept.id,
  );

  const sorted = [...departments].sort((a, b) => {
    const aIsUserDept = userDeptIds.includes(a.id);
    const bIsUserDept = userDeptIds.includes(b.id);

    if (aIsUserDept && !bIsUserDept) return -1;
    if (!aIsUserDept && bIsUserDept) return 1;

    return a.name.localeCompare(b.name, undefined, { sensitivity: "base" });
  });

  const lastRelevantIndex = sorted.findLastIndex((dept) =>
    userDeptIds.includes(dept.id),
  );

  return { sortedDepartments: sorted, lastRelevantIndex };
};
