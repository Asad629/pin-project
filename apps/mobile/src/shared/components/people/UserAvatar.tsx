import type { Department } from "@pin/contracts/entities";
import React from "react";
import {
  Image,
  StyleSheet,
  Text,
  TextStyle,
  View,
  ViewStyle,
} from "react-native";
import { getInitials } from "shared/utils/getInitials";
import { getFullName } from "shared/utils/name";
import DepartmentIcon from "../Departments/DepartmentIcon";

const AVATAR_COLOR = "#64748B";

interface UserAvatarUser {
  firstName: string;
  lastName: string;
  profilePicture?: string | null;
}

interface UserAvatarProps {
  user?: UserAvatarUser | null;
  department?: Partial<Department> | null;
  size?: number;
  style?: ViewStyle;
  textStyle?: TextStyle;
  borderRadius?: number;
}

const UserAvatar = ({
  user,
  department,
  size = 32,
  style,
  textStyle,
  borderRadius,
}: UserAvatarProps) => {
  if (user) {
    const avatarBorderRadius =
      borderRadius !== undefined ? borderRadius : size / 2;

    if (user.profilePicture) {
      return (
        <View style={[styles.container, style]}>
          <Image
            source={{ uri: user.profilePicture }}
            style={{
              width: size,
              height: size,
              borderRadius: avatarBorderRadius,
            }}
          />
        </View>
      );
    }

    return (
      <View style={[styles.container, style]}>
        <View
          style={[
            styles.avatar,
            {
              width: size,
              height: size,
              borderRadius: avatarBorderRadius,
              backgroundColor: AVATAR_COLOR,
            },
          ]}
        >
          <Text
            style={[
              styles.avatarText,
              {
                fontSize: size <= 32 ? 12 : 14,
                color: "#FFFFFF",
              },
              textStyle,
            ]}
          >
            {getInitials(getFullName(user))}
          </Text>
        </View>
      </View>
    );
  }

  if (department) {
    return (
      <DepartmentIcon
        department={department}
        containerSize={size}
        size={size * 0.6}
        containerStyle={style}
      />
    );
  }

  return null;
};

const styles = StyleSheet.create({
  container: {
    position: "relative",
  },
  avatar: {
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontWeight: "600",
  },
});

export default UserAvatar;
