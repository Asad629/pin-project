import { Feather } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import { useThemeColors } from "src/hooks/useThemeColors";

interface FollowButtonProps {
  isFollowing: boolean;
}

const FollowButton = ({ isFollowing }: FollowButtonProps) => {
  const themeColors = useThemeColors();

  return (
    <View
      style={[
        styles.container,
        isFollowing
          ? {
              backgroundColor: themeColors.blue.light,
              borderColor: themeColors.ui.border,
            }
          : {
              backgroundColor: themeColors.ui.card,
              borderColor: themeColors.ui.border,
            },
      ]}
    >
      <Feather
        name={isFollowing ? "bell" : "bell-off"}
        size={14}
        color={isFollowing ? themeColors.blue.medium : themeColors.ui.text}
      />
      <Text
        style={[
          styles.text,
          {
            color: isFollowing ? themeColors.blue.medium : themeColors.ui.text,
          },
        ]}
      >
        {isFollowing ? "Following" : "Follow"}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  text: {
    fontWeight: "500",
    fontSize: 14,
  },
});

export default FollowButton;
