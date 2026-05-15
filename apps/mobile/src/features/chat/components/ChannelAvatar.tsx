import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { memo } from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import DepartmentIcon from "shared/components/Departments/DepartmentIcon";
import { getInitials } from "shared/utils/getInitials";
import { useThemeColors } from "src/hooks/useThemeColors";
import type { ChatChannelType } from "../types";
import GroupAvatar from "./GroupAvatar";

const AVATAR_COLOR = "#64748B";

interface MemberInfo {
  id: string;
  name: string;
  image?: string;
}

export interface ChannelAvatarProps {
  type: ChatChannelType;
  size?: number;
  otherMember?: MemberInfo;
  groupMembers?: MemberInfo[];
  department?: { color?: string; icon?: string };
  memberCount?: number;
}

const ChannelAvatar = memo(function ChannelAvatar({
  type,
  size = 44,
  otherMember,
  groupMembers,
  department,
  memberCount,
}: ChannelAvatarProps) {
  const themeColors = useThemeColors();
  const iconSize = Math.round(size / 2);
  const badgeSize = Math.round(size * 0.41);

  if (type === "direct" && otherMember) {
    if (otherMember.image) {
      return (
        <Image
          source={{ uri: otherMember.image }}
          style={{ width: size, height: size, borderRadius: size / 2 }}
        />
      );
    }
    return (
      <View
        style={[
          styles.avatarContainer,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: AVATAR_COLOR,
          },
        ]}
      >
        <Text
          style={[styles.avatarText, { fontSize: Math.round(size * 0.32) }]}
        >
          {getInitials(otherMember.name)}
        </Text>
      </View>
    );
  }

  if (type === "group" && groupMembers && groupMembers.length > 0) {
    return <GroupAvatar members={groupMembers} size={size} />;
  }

  if (type === "department" && department?.color) {
    return (
      <View>
        <DepartmentIcon
          department={department}
          containerSize={size}
          size={iconSize}
        />
        <View
          style={[
            styles.departmentBadge,
            {
              backgroundColor: department.color,
              minWidth: badgeSize,
              height: badgeSize,
              borderRadius: badgeSize / 2,
              borderWidth: 1.5,
              borderColor: themeColors.ui.background,
            },
          ]}
        >
          <Text
            style={[
              styles.departmentBadgeText,
              { fontSize: Math.round(badgeSize * 0.5) },
            ]}
          >
            {memberCount ?? 0}
          </Text>
        </View>
      </View>
    );
  }

  if (type === "broadcast") {
    return (
      <View
        style={[
          styles.broadcastBadge,
          {
            width: size,
            height: size,
            borderRadius: Math.round(size * 0.27),
            backgroundColor: themeColors.purple.light,
            borderColor: themeColors.purple.medium + "4D",
          },
        ]}
      >
        <Feather
          name="volume-2"
          size={iconSize}
          color={themeColors.purple.medium}
        />
      </View>
    );
  }

  if (type === "incident") {
    return (
      <View
        style={[
          styles.incidentBadge,
          {
            width: size,
            height: size,
            borderRadius: Math.round(size * 0.27),
            backgroundColor: themeColors.iconBg.red,
            borderColor: themeColors.red.medium + "4D",
          },
        ]}
      >
        <MaterialCommunityIcons
          name="shield-half-full"
          size={Math.round(size * 0.59)}
          color={themeColors.red.medium}
        />
      </View>
    );
  }

  if (type === "pin" && department?.color) {
    return (
      <DepartmentIcon
        department={department}
        containerSize={size}
        size={iconSize}
      />
    );
  }

  const iconName =
    type === "pin" ? "map-pin" : type === "group" ? "users" : "user";
  return (
    <View
      style={[
        styles.iconContainer,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: themeColors.ui.separator,
        },
      ]}
    >
      <Feather
        name={iconName}
        size={Math.round(size * 0.45)}
        color={themeColors.ui.textSecondary}
      />
    </View>
  );
});

const styles = StyleSheet.create({
  avatarContainer: {
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontWeight: "600",
    color: "white",
  },
  departmentBadge: {
    position: "absolute",
    bottom: -2,
    right: -2,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 2,
  },
  departmentBadgeText: {
    fontWeight: "700",
    color: "white",
  },
  broadcastBadge: {
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  incidentBadge: {
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  iconContainer: {
    alignItems: "center",
    justifyContent: "center",
  },
});

export default ChannelAvatar;
