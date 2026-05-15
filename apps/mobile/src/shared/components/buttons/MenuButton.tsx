import { Feather } from "@expo/vector-icons";
import { StyleSheet, View } from "react-native";
import { useThemeColors } from "src/hooks/useThemeColors";

const MenuButton = () => {
  const themeColors = useThemeColors();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: themeColors.ui.card,
          borderColor: themeColors.ui.border,
        },
      ]}
    >
      <Feather name="more-horizontal" size={20} color={themeColors.ui.text} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});

export default MenuButton;
