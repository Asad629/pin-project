import type { Department } from "@pin/contracts/entities";
import { useRouter } from "expo-router";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import {
  DepartmentIcon,
  OverlappingAvatars,
  UserAvatar,
} from "shared/components";
import { useThemeColors } from "src/hooks/useThemeColors";

interface ChatUserRowProps {
  userId: string;
  name: string;
  image?: string;
  departments?: Department[];
  rightContent?: ReactNode;
}

function ChatUserRow({
  userId,
  name,
  image,
  departments,
  rightContent,
}: ChatUserRowProps) {
  const themeColors = useThemeColors();
  const router = useRouter();
  const userForAvatar = {
    firstName: name.split(" ")[0] || "",
    lastName: name.split(" ").slice(1).join(" ") || "",
    profilePicture: image,
  };

  const hasDepartments = !!departments && departments.length > 0;

  const handlePress = () => {
    if (userId) {
      router.push({ pathname: "/(protected)/user-info", params: { userId } });
    }
  };

  return (
    <Pressable
      onPress={handlePress}
      style={({ pressed }) => [styles.row, { opacity: pressed ? 0.6 : 1 }]}
    >
      <View style={styles.info}>
        <UserAvatar user={userForAvatar} />
        <View style={styles.textContainer}>
          <Text
            style={[styles.name, { color: themeColors.ui.text }]}
            numberOfLines={1}
          >
            {name}
          </Text>
          {hasDepartments &&
            (departments!.length === 1 ? (
              <Text
                style={[
                  styles.departmentText,
                  { color: themeColors.ui.textMuted },
                ]}
                numberOfLines={1}
              >
                {departments![0].name}
              </Text>
            ) : (
              <OverlappingAvatars size={20} maxVisible={5} overlap={-6}>
                {departments!.map((dept) => (
                  <DepartmentIcon
                    key={dept.id}
                    department={dept}
                    containerSize={20}
                    size={10}
                    showBorder
                    borderWidth={1}
                    borderColor={themeColors.ui.card}
                  />
                ))}
              </OverlappingAvatars>
            ))}
        </View>
      </View>
      {rightContent}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 8,
  },
  info: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  textContainer: {
    flex: 1,
    gap: 4,
  },
  name: {
    fontSize: 15,
    fontWeight: "600",
  },
  departmentText: {
    fontSize: 12,
  },
});

export default ChatUserRow;
