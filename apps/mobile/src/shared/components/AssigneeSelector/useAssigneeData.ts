import type { Department, User } from "@pin/contracts/entities";
import { useEffect, useMemo, useState } from "react";
import { useUserProfile } from "src/stores";

const SECTION_TITLES = {
  ME: "Me",
  CURRENTLY_SELECTED: "Currently Selected",
  MY_TEAMS: "My Team(s)",
  OTHER_TEAMS: "Other Teams",
};

interface UseAssigneeDataParams {
  users: User[];
  departments: Department[];
  activeAssignee: string | null;
  scope: "OWN" | "TEAMS" | "ALL";
  usersOnly?: boolean;
}

export function useAssigneeData({
  users,
  departments,
  activeAssignee,
  scope,
  usersOnly = false,
}: UseAssigneeDataParams) {
  const userProfile = useUserProfile();
  const [sectionData, setSectionData] = useState<any[]>([]);

  const memoizedSections = useMemo(() => {
    if (!users?.length || !departments?.length || !userProfile) {
      return [];
    }

    const currentUser = users.find((user) => user.id === userProfile.id);
    if (!currentUser) return [];

    const meUser = { ...currentUser, isMe: true };
    const userDeptIds =
      userProfile.departments?.map((dept: Department) => dept.id) || [];
    const isAllScope = scope === "ALL";

    const isNotActiveAssignee = (item: any) => item.id !== activeAssignee;
    const isNotCurrentUser = (item: any) => item.id !== userProfile.id;

    const sections: any[] = [];

    const isActiveMe = activeAssignee === userProfile.id;
    sections.push({
      title: isActiveMe ? SECTION_TITLES.CURRENTLY_SELECTED : SECTION_TITLES.ME,
      data: [meUser],
    });

    if (activeAssignee && activeAssignee !== userProfile.id) {
      const selectedUser = users.find((u) => u.id === activeAssignee);
      const selectedDept = usersOnly
        ? undefined
        : departments.find((d) => d.id === activeAssignee);
      const selected = selectedUser || selectedDept;
      if (selected) {
        sections.push({
          title: SECTION_TITLES.CURRENTLY_SELECTED,
          data: [selected],
        });
      }
    }

    // My Teams — own departments + users from own departments
    const myDepts = departments
      .filter((dept) => userDeptIds.includes(dept.id))
      .filter(isNotActiveAssignee);

    const myUsers = users
      .filter((user) => {
        const deptId = user.departments?.[0]?.id;
        return deptId && userDeptIds.includes(deptId);
      })
      .filter(isNotCurrentUser)
      .filter(isNotActiveAssignee);

    const myTeamData = usersOnly ? myUsers : [...myDepts, ...myUsers];
    if (myTeamData.length > 0) {
      sections.push({
        title: SECTION_TITLES.MY_TEAMS,
        data: myTeamData,
      });
    }

    // Other Teams
    // TEAMS scope: other departments only (no individual users)
    // ALL scope: other departments + their users
    const otherDepts = departments
      .filter((dept) => !userDeptIds.includes(dept.id))
      .filter(isNotActiveAssignee);

    const otherUsers = isAllScope
      ? users
          .filter((user) => {
            const deptId = user.departments?.[0]?.id;
            return deptId && !userDeptIds.includes(deptId);
          })
          .filter(isNotCurrentUser)
          .filter(isNotActiveAssignee)
      : [];

    const otherTeamData = usersOnly
      ? otherUsers
      : [...otherDepts, ...otherUsers];
    if (otherTeamData.length > 0) {
      sections.push({
        title: SECTION_TITLES.OTHER_TEAMS,
        data: otherTeamData,
      });
    }

    return sections;
  }, [users, departments, userProfile, activeAssignee, scope, usersOnly]);

  useEffect(() => {
    setSectionData(memoizedSections);
  }, [memoizedSections]);

  return sectionData;
}
