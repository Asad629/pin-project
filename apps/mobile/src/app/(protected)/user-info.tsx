import { Stack, useLocalSearchParams } from "expo-router";
import { useGetUser } from "hooks";
import React, { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import {
  DepartmentIcon,
  InfoRow,
  InfoSection,
  Spinner,
} from "shared/components";
import { ProfilePictureViewer, UserAvatar } from "shared/components/people";
import { getFullName } from "shared/utils/name";
import { getRoleDisplayName } from "shared/utils/userUtils";
import { useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";

export default function UserInfoModal() {
  const themeColors = useThemeColors();
  const params = useLocalSearchParams<{ userId?: string }>();
  const { user, isLoading } = useGetUser(params.userId);
  const [viewerVisible, setViewerVisible] = useState(false);

  useEffect(() => {
    mixpanel.track("Page Viewed", { page: "User Info Modal" });
  }, []);

  if (isLoading) {
    return (
      <View
        style={[
          styles.errorContainer,
          { backgroundColor: themeColors.ui.background },
        ]}
      >
        <Stack.Screen
          options={{
            headerStyle: { backgroundColor: themeColors.ui.background },
            contentStyle: { backgroundColor: themeColors.ui.background },
          }}
        />
        <Spinner color={themeColors.ui.textSecondary} noContainer />
      </View>
    );
  }

  if (!user) {
    return (
      <View
        style={[
          styles.errorContainer,
          { backgroundColor: themeColors.ui.background },
        ]}
      >
        <Stack.Screen
          options={{
            headerStyle: { backgroundColor: themeColors.ui.background },
            contentStyle: { backgroundColor: themeColors.ui.background },
          }}
        />
        <Text
          style={[styles.errorText, { color: themeColors.ui.textSecondary }]}
        >
          User information not available
        </Text>
      </View>
    );
  }

  return (
    <>
      <Stack.Screen
        options={{
          headerStyle: { backgroundColor: themeColors.ui.background },
          contentStyle: { backgroundColor: themeColors.ui.background },
        }}
      />
      <ScrollView
        style={{ backgroundColor: themeColors.ui.background }}
        contentContainerStyle={[
          styles.scrollContent,
          { backgroundColor: themeColors.ui.background },
        ]}
      >
        <View style={styles.avatarSection}>
          <Pressable
            onPress={() => user.profilePicture && setViewerVisible(true)}
            disabled={!user.profilePicture}
          >
            <UserAvatar user={user} size={80} textStyle={{ fontSize: 24 }} />
          </Pressable>
        </View>

        {user.profilePicture && (
          <ProfilePictureViewer
            visible={viewerVisible}
            imageUrl={user.profilePicture}
            onClose={() => setViewerVisible(false)}
          />
        )}

        <InfoSection title="CONTACT INFORMATION">
          <InfoRow label="Name" value={getFullName(user)} />
          <InfoRow label="Email" value={user.email} showBorder />
          {user.phone && (
            <InfoRow label="Phone" value={user.phone} showBorder />
          )}
          <InfoRow
            label="Role"
            value={getRoleDisplayName(user.role)}
            showBorder
          />
        </InfoSection>

        <InfoSection title={`TEAMS (${(user.departments || []).length})`}>
          {(user.departments || []).length > 0 ? (
            <View style={styles.compactList}>
              {(user.departments || []).map((dept) => (
                <View key={dept.id} style={styles.compactRow}>
                  <DepartmentIcon
                    department={dept}
                    containerSize={24}
                    size={14}
                  />
                  <Text
                    style={[styles.compactText, { color: themeColors.ui.text }]}
                    numberOfLines={1}
                  >
                    {dept.name}
                  </Text>
                </View>
              ))}
            </View>
          ) : (
            <View style={styles.compactRow}>
              <Text
                style={[
                  styles.compactText,
                  { color: themeColors.ui.textSecondary },
                ]}
              >
                No Department
              </Text>
            </View>
          )}
        </InfoSection>

        <InfoSection title="ADDITIONAL INFORMATION">
          <InfoRow
            layout="row"
            label="Member Since"
            value={
              user.createdAt
                ? new Date(user.createdAt).toLocaleDateString("en-US", {
                    month: "short",
                    year: "numeric",
                  })
                : "N/A"
            }
          />
        </InfoSection>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    padding: 20,
  },
  errorContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  errorText: {
    fontSize: 16,
  },
  avatarSection: {
    alignItems: "center",
    marginBottom: 40,
    marginTop: 60,
  },
  compactList: {
    paddingVertical: 6,
  },
  compactRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  compactText: {
    fontSize: 14,
    flex: 1,
  },
});
