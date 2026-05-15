import React from "react";
import {
  StyleSheet,
  Text,
  TextStyle,
  TouchableOpacity,
  View,
  ViewStyle,
} from "react-native";
import { useThemeColors } from "src/hooks/useThemeColors";
import Spinner from "../ui/Spinner";

interface SecondaryButtonProps {
  onButtonPress: () => void;
  buttonText: string;
  icon?: React.ReactNode;
  isLoading?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  disabled?: boolean;
}

const SecondaryButton = ({
  onButtonPress,
  buttonText,
  icon,
  isLoading = false,
  style,
  textStyle,
  disabled,
  ...props
}: SecondaryButtonProps) => {
  const Colors = useThemeColors();

  return (
    <TouchableOpacity
      {...props}
      style={[
        buttonStyles.button,
        { backgroundColor: Colors.ui.separator, borderColor: Colors.ui.border },
        (isLoading || disabled) && { backgroundColor: Colors.blue.light },
        style,
      ]}
      onPress={isLoading ? null : onButtonPress}
      disabled={isLoading || disabled}
    >
      {isLoading ? (
        <Spinner size="small" color={Colors.blue.medium} noContainer={true} />
      ) : (
        <View style={buttonStyles.contentContainer}>
          {icon && <View style={buttonStyles.iconContainer}>{icon}</View>}
          {buttonText && (
            <Text
              style={[
                buttonStyles.buttonTextBase,
                { color: Colors.ui.textSecondary },
                textStyle,
                icon && buttonText ? buttonStyles.textWithIcon : null,
              ]}
            >
              {buttonText}
            </Text>
          )}
        </View>
      )}
    </TouchableOpacity>
  );
};

export default SecondaryButton;

const buttonStyles = StyleSheet.create({
  button: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 0.5,
  },
  buttonTextBase: {
    fontSize: 15,
    fontWeight: "600",
    textAlign: "center",
  },
  iconContainer: {
    alignItems: "center",
    justifyContent: "center",
  },
  contentContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  textWithIcon: {
    marginLeft: 8,
  },
});
