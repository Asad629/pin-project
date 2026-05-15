import { Feather } from "@expo/vector-icons";
import { useLocalSearchParams } from "expo-router";
import { useMemo } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import {
  CollapsibleSection,
  DepartmentIcon,
  Divider,
  Spinner,
  UserAvatar,
} from "shared/components";
import { getFullName } from "shared/utils/name";
import { useSeriesDetails } from "src/hooks/series";
import { useThemeColors } from "src/hooks/useThemeColors";
import { useUserProfile } from "src/stores";

type FollowerUser = {
  id: string;
  firstName: string;
  lastName: string;
  profilePicture?: string | null;
  departments?: Array<{
    id: string;
    name: string;
    color: string;
    icon: string;
  }>;
};

type FollowerEntry = { user: FollowerUser };

type DepartmentInfo = { id: string; name: string; color: string; icon: string };

type DepartmentGroup = {
  id: string;
  name: string;
  department: DepartmentInfo | null;
  users: FollowerUser[];
};

const NO_DEPT_KEY = "no-department";

const groupFollowersByDepartment = (
  followers: FollowerEntry[],
): DepartmentGroup[] => {
  const groups = new Map<string, DepartmentGroup>();

  for (const { user } of followers) {
    const userDepts = user.departments ?? [];

    if (userDepts.length === 0) {
      const group = groups.get(NO_DEPT_KEY) ?? {
        id: NO_DEPT_KEY,
        name: "No Department",
        department: null,
        users: [],
      };
      if (!group.users.some((u) => u.id === user.id)) {
        group.users.push(user);
      }
      groups.set(NO_DEPT_KEY, group);
      continue;
    }

    for (const dept of userDepts) {
      const group = groups.get(dept.id) ?? {
        id: dept.id,
        name: dept.name,
        department: dept,
        users: [],
      };
      if (!group.users.some((u) => u.id === user.id)) {
        group.users.push(user);
      }
      groups.set(dept.id, group);
    }
  }

  return Array.from(groups.values()).sort((a, b) => {
    if (a.id === NO_DEPT_KEY) return 1;
    if (b.id === NO_DEPT_KEY) return -1;
    return a.name.localeCompare(b.name);
  });
};

export default function SeriesFollowersViewScreen() {
  const { seriesId } = useLocalSearchParams<{ seriesId: string }>();
  const userProfile = useUserProfile();
  const Colors = useThemeColors();

  const { series, isLoading } = useSeriesDetails(seriesId);

  const followers = (series?.followers ?? []) as FollowerEntry[];
  const departmentGroups = useMemo(
    () => groupFollowersByDepartment(followers),
    [followers],
  );

  if (isLoading) {
    return <Spinner />;
  }

  if (followers.length === 0) {
    return (
      <View
        style={[styles.emptyState, { backgroundColor: Colors.ui.background }]}
      >
        <Feather name="users" size={40} color={Colors.ui.textSecondary} />
        <Text style={[styles.emptyTitle, { color: Colors.ui.text }]}>
          No followers
        </Text>
        <Text
          style={[styles.emptySubtitle, { color: Colors.ui.textSecondary }]}
        >
          No one is following this series
        </Text>
      </View>
    );
  }

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      style={[styles.list, { backgroundColor: Colors.ui.background }]}
      contentContainerStyle={styles.listContent}
    >
      {departmentGroups.map((group) => (
        <CollapsibleSection
          key={group.id}
          title={group.name}
          count={group.users.length}
          defaultCollapsed
          containerStyle={styles.section}
          titleIcon={
            group.department ? (
              <DepartmentIcon
                department={group.department}
                containerSize={24}
                size={12}
              />
            ) : undefined
          }
        >
          {group.users.map((user, index) => {
            const isCurrentUser = userProfile?.id === user.id;
            return (
              <View key={user.id}>
                <View style={styles.followerRow}>
                  <View style={styles.followerInfo}>
                    <UserAvatar user={user} />
                    <View style={styles.followerDetails}>
                      <View style={styles.nameContainer}>
                        <Text
                          style={[
                            styles.followerName,
                            { color: Colors.ui.text },
                          ]}
                        >
                          {getFullName(user)}
                        </Text>
                        {isCurrentUser && (
                          <View
                            style={[
                              styles.youBadge,
                              { backgroundColor: Colors.blue.light },
                            ]}
                          >
                            <Text
                              style={[
                                styles.youText,
                                { color: Colors.blue.medium },
                              ]}
                            >
                              Me
                            </Text>
                          </View>
                        )}
                      </View>
                    </View>
                  </View>
                </View>
                {index < group.users.length - 1 && <Divider />}
              </View>
            );
          })}
        </CollapsibleSection>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  list: {
    flex: 1,
  },
  listContent: {
    padding: 16,
    paddingBottom: 40,
    gap: 12,
  },
  section: {
    marginBottom: 0,
  },
  followerRow: {
    paddingVertical: 12,
  },
  followerInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: 10,
  },
  followerDetails: {
    flex: 1,
  },
  nameContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  followerName: {
    fontSize: 14,
    fontWeight: "500",
  },
  youBadge: {
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  youText: {
    fontSize: 10,
    fontWeight: "600",
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 40,
    paddingTop: 60,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: "600",
    textAlign: "center",
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: "center",
  },
});
