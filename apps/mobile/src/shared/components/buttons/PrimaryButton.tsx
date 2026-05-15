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

interface PrimaryButtonProps {
  onButtonPress: () => void;
  buttonText: string;
  icon?: React.ReactNode;
  isLoading?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  spinnerColor?: string;
  disabled?: boolean;
  enabledColor?: string;
  disabledColor?: string;
  disabledTextColor?: string;
}

const PrimaryButton = ({
  onButtonPress,
  buttonText,
  icon,
  isLoading = false,
  style,
  textStyle,
  spinnerColor = "#FFF",
  disabled,
  enabledColor,
  disabledColor,
  disabledTextColor,
  ...props
}: PrimaryButtonProps) => {
  const Colors = useThemeColors();

  return (
    <TouchableOpacity
      {...props}
      style={[
        buttonStyles.button,
        { backgroundColor: Colors.blue.medium },
        enabledColor &&
          !(isLoading || disabled) && { backgroundColor: enabledColor },
        (isLoading || disabled) &&
          (disabledColor
            ? { backgroundColor: disabledColor }
            : { backgroundColor: Colors.ui.border }),
        style,
      ]}
      onPress={isLoading ? null : onButtonPress}
      disabled={isLoading || disabled}
    >
      {isLoading ? (
        <Spinner size="small" color={spinnerColor} noContainer={true} />
      ) : (
        <View style={buttonStyles.contentContainer}>
          {icon && <View style={buttonStyles.iconContainer}>{icon}</View>}
          {buttonText && (
            <Text
              style={[
                disabled
                  ? disabledTextColor
                    ? { ...buttonStyles.disabledText, color: disabledTextColor }
                    : [
                        buttonStyles.disabledText,
                        { color: Colors.ui.textMuted },
                      ]
                  : buttonStyles.buttonText,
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

export default PrimaryButton;

const buttonStyles = StyleSheet.create({
  button: {
    paddingVertical: 16,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: {
    color: "#FFFFFF",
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
  disabledText: {
    fontSize: 15,
    fontWeight: "600",
    textAlign: "center",
  },
});
