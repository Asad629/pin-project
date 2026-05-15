import { Link } from "expo-router";
import React from "react";
import {
  FlatList,
  type StyleProp,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  type ViewStyle,
} from "react-native";

import type { User } from "@pin/contracts/entities";
import type { ColorPalette } from "shared/colors";
import { getFullName } from "shared/utils/name";
import { useThemeColors } from "src/hooks/useThemeColors";
import { useUserProfile } from "src/stores";
import DepartmentIcon from "../Departments/DepartmentIcon";
import UserAvatar from "../people/UserAvatar";
import CollapsibleSection from "./CollapsibleSection";
import Divider from "./Divider";
import OverlappingAvatars from "./OverlappingAvatars";

interface FollowersSectionProps {
  followerData: User[];
  editHref: string;
}

interface FollowersListProps {
  followerData: User[];
  scrollEnabled?: boolean;
  style?: StyleProp<ViewStyle>;
  contentContainerStyle?: StyleProp<ViewStyle>;
  contentInsetAdjustmentBehavior?:
    | "automatic"
    | "scrollableAxes"
    | "never"
    | "always";
}

interface RenderFollowerProps {
  item: User;
  index: number;
  currentUserId?: string;
  totalCount: number;
  Colors: ColorPalette;
}

const renderFollower = ({
  item,
  index,
  currentUserId,
  totalCount,
  Colors,
}: RenderFollowerProps) => {
  const isCurrentUser = currentUserId === item.id;

  return (
    <>
      <View style={localStyles.followerRow}>
        <View style={localStyles.followerInfo}>
          <UserAvatar user={item} />

          <View style={localStyles.followerDetails}>
            <View style={localStyles.nameContainer}>
              <Text
                style={[
                  localStyles.followerName,
                  { color: Colors.ui.textSecondary },
                ]}
              >
                {getFullName(item)}
              </Text>
              {isCurrentUser && (
                <View
                  style={[
                    localStyles.youBadge,
                    { backgroundColor: Colors.iconBg.blue },
                  ]}
                >
                  <Text
                    style={[localStyles.youText, { color: Colors.blue.medium }]}
                  >
                    Me
                  </Text>
                </View>
              )}
            </View>
            {item.departments &&
              item.departments.length > 0 &&
              (() => {
                const depts = item.departments.map(
                  (d: any) => d.department ?? d,
                );
                if (depts.length === 1) {
                  return (
                    <Text
                      style={[
                        localStyles.departmentText,
                        { color: Colors.ui.textMuted },
                      ]}
                    >
                      {depts[0].name}
                    </Text>
                  );
                }
                return (
                  <OverlappingAvatars
                    size={20}
                    maxVisible={5}
                    overlap={-6}
                    containerStyle={localStyles.departmentIcons}
                  >
                    {depts.map((dept: any) => (
                      <DepartmentIcon
                        key={dept.id}
                        department={dept}
                        containerSize={20}
                        size={10}
                        showBorder
                        borderWidth={1}
                        borderColor={Colors.ui.card}
                      />
                    ))}
                  </OverlappingAvatars>
                );
              })()}
          </View>
        </View>
      </View>
      {index < totalCount - 1 && <Divider />}
    </>
  );
};

export const FollowersList = ({
  followerData,
  scrollEnabled = true,
  style,
  contentContainerStyle,
  contentInsetAdjustmentBehavior,
}: FollowersListProps) => {
  const Colors = useThemeColors();
  const userProfile = useUserProfile();

  return (
    <FlatList
      data={followerData}
      renderItem={({ item, index }) =>
        renderFollower({
          item,
          index,
          currentUserId: userProfile?.id,
          totalCount: followerData.length,
          Colors,
        })
      }
      ListEmptyComponent={
        <View style={localStyles.emptyContainer}>
          <Text style={[localStyles.emptyText, { color: Colors.ui.textMuted }]}>
            No followers
          </Text>
        </View>
      }
      keyExtractor={(item) => item.id}
      scrollEnabled={scrollEnabled}
      style={style}
      contentContainerStyle={contentContainerStyle}
      contentInsetAdjustmentBehavior={contentInsetAdjustmentBehavior}
    />
  );
};

const FollowersSection = ({
  followerData,
  editHref,
}: FollowersSectionProps) => {
  const Colors = useThemeColors();

  const editButton = (
    <Link href={editHref as never} asChild>
      <TouchableOpacity>
        <Text style={[localStyles.editText, { color: Colors.blue.medium }]}>
          Edit
        </Text>
      </TouchableOpacity>
    </Link>
  );

  return (
    <CollapsibleSection
      title="Followers"
      count={followerData.length}
      actionButton={editButton}
    >
      <FollowersList followerData={followerData} scrollEnabled={false} />
    </CollapsibleSection>
  );
};

const localStyles = StyleSheet.create({
  editText: {
    fontWeight: "500",
    fontSize: 14,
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
    gap: 4,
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
  departmentText: {
    fontSize: 12,
  },
  departmentIcons: {},
  youBadge: {
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  youText: {
    fontSize: 10,
    fontWeight: "600",
  },
  emptyContainer: {
    paddingVertical: 10,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 14,
  },
});

export default FollowersSection;
