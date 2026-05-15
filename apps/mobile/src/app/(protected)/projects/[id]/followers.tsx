import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { StyleSheet, Text, TouchableOpacity } from "react-native";
import { FollowersList, Spinner } from "shared/components";
import { useProjectDetails, useProjectFollowers } from "src/hooks/projects";
import { useThemeColors } from "src/hooks/useThemeColors";

export default function ProjectFollowersScreen() {
  const { id: projectId } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const Colors = useThemeColors();

  const { project, isLoading: isProjectLoading } = useProjectDetails(projectId);
  const { followers: fetchedFollowers, isLoading: isFollowersLoading } =
    useProjectFollowers(projectId);

  const goToEditFollowers = () => {
    router.push({
      pathname: "/(protected)/projects/[id]/manage/followers",
      params: { id: projectId },
    });
  };

  const headerRight = () => (
    <TouchableOpacity
      onPress={goToEditFollowers}
      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      style={styles.headerEditButton}
    >
      <Text style={[styles.headerEditText, { color: Colors.blue.medium }]}>
        Edit
      </Text>
    </TouchableOpacity>
  );

  if (
    (isProjectLoading || isFollowersLoading) &&
    !project &&
    !fetchedFollowers
  ) {
    return (
      <>
        <Stack.Screen options={{ headerRight }} />
        <Spinner />
      </>
    );
  }

  const followers = fetchedFollowers ?? project?.followers ?? [];

  return (
    <>
      <Stack.Screen options={{ headerRight }} />
      <FollowersList
        followerData={followers}
        contentInsetAdjustmentBehavior="automatic"
        style={[styles.container, { backgroundColor: Colors.ui.background }]}
        contentContainerStyle={styles.content}
      />
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  headerEditButton: {
    paddingHorizontal: 4,
    paddingVertical: 8,
  },
  headerEditText: {
    fontSize: 16,
    fontWeight: "600",
  },
});
