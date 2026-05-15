import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useCallback, type ReactNode } from "react";
import { Image, StyleSheet, TouchableOpacity, View } from "react-native";
import { OverlappingAvatars } from "shared/components/ui";
import { getInitials } from "shared/utils/getInitials";
import { useThemeColors } from "src/hooks/useThemeColors";

const AVATAR_COLOR = "#64748B";

export interface HeaderMember {
  name: string;
  image?: string;
}

interface EntityChatHeaderProps {
  channelId: string;
  channelType: string;
  memberCount: number;
  members: HeaderMember[];
  rightElement?: ReactNode;
}

import { Text } from "react-native";

const EntityChatHeader = ({
  channelId,
  channelType,
  members,
  rightElement,
}: EntityChatHeaderProps) => {
  const router = useRouter();
  const themeColors = useThemeColors();

  const handleParticipantsPress = useCallback(() => {
    router.push({
      pathname: "/chat/[type]/[channelId]/participants",
      params: { type: channelType, channelId },
    } as never);
  }, [router, channelId, channelType]);

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: themeColors.ui.background,
          borderBottomColor: themeColors.ui.border,
        },
      ]}
    >
      <TouchableOpacity
        style={styles.header}
        onPress={handleParticipantsPress}
        activeOpacity={0.7}
      >
        {members.length > 0 ? (
          <OverlappingAvatars size={30} maxVisible={3} overlap={-8}>
            {members.map((m, i) => (
              <View key={i} style={styles.avatarWrapper}>
                {m.image ? (
                  <Image
                    source={{ uri: m.image }}
                    style={[
                      styles.avatar,
                      { borderColor: themeColors.ui.background },
                    ]}
                  />
                ) : (
                  <View
                    style={[
                      styles.avatar,
                      {
                        backgroundColor: AVATAR_COLOR,
                        borderColor: themeColors.ui.background,
                      },
                    ]}
                  >
                    <Text style={styles.avatarText}>{getInitials(m.name)}</Text>
                  </View>
                )}
              </View>
            ))}
          </OverlappingAvatars>
        ) : (
          <View
            style={[
              styles.iconContainer,
              { backgroundColor: themeColors.ui.separator },
            ]}
          >
            <Feather
              name="users"
              size={18}
              color={themeColors.ui.textSecondary}
            />
          </View>
        )}
        <Feather
          name="chevron-right"
          size={14}
          color={themeColors.ui.textSecondary}
        />
      </TouchableOpacity>

      {rightElement}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    gap: 12,
  },
  header: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  iconContainer: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarWrapper: {
    width: 30,
    height: 30,
    position: "relative",
  },
  avatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
  },
  avatarText: {
    fontSize: 10,
    fontWeight: "600",
    color: "white",
  },
});

export default EntityChatHeader;
