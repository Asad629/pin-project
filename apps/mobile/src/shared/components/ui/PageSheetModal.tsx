import { useNavigation } from "@react-navigation/native";
import React, { useEffect } from "react";
import { Modal, Platform, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useThemeColors } from "src/hooks/useThemeColors";

interface PageSheetModalProps {
  visible: boolean;
  onClose: () => void;
  onConfirm?: () => void;
  title: string;
  children: React.ReactNode;
  showConfirmButton?: boolean;
  confirmDisabled?: boolean;
  leftButtonIcon?: "x" | "chevron-left";
}

const PageSheetModal = ({
  visible,
  onClose,
  onConfirm,
  title,
  children,
  showConfirmButton = true,
  confirmDisabled = false,
  leftButtonIcon = "x",
}: PageSheetModalProps) => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const Colors = useThemeColors();

  useEffect(() => {
    if (visible) {
      navigation.setOptions({
        gestureEnabled: false,
      });
    } else {
      navigation.setOptions({
        gestureEnabled: true,
      });
    }

    return () => {
      navigation.setOptions({
        gestureEnabled: true,
      });
    };
  }, [visible, navigation]);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="formSheet"
      onRequestClose={onClose}
    >
      <View
        style={[
          styles.container,
          { backgroundColor: Colors.ui.background },
          {
            paddingBottom: insets.bottom,
            paddingTop: Platform.OS === "android" ? insets.top : 0,
          },
        ]}
      >
        <View
          style={[styles.header, { borderBottomColor: Colors.ui.separator }]}
        >
          <ModalHeaderButton
            type="close"
            onPress={onClose}
            icon={leftButtonIcon}
          />
          <ModalTitle title={title} />
          {showConfirmButton && onConfirm ? (
            <ModalHeaderButton
              type="confirm"
              onPress={onConfirm}
              disabled={confirmDisabled}
            />
          ) : (
            <View style={styles.headerButtonPlaceholder} />
          )}
        </View>
        <View style={styles.content}>{children}</View>
      </View>
    </Modal>
  );
};

interface ModalHeaderButtonProps {
  type: "close" | "confirm";
  onPress: () => void;
  icon?: "x" | "chevron-left";
  disabled?: boolean;
}

const ModalHeaderButton = ({
  type,
  onPress,
  icon,
  disabled = false,
}: ModalHeaderButtonProps) => {
  const Feather = require("@expo/vector-icons").Feather;
  const { TouchableOpacity } = require("react-native");
  const Colors = useThemeColors();

  const iconName = type === "close" ? icon || "x" : "check";
  const iconSize = icon === "chevron-left" ? 28 : 26;
  const iconColor =
    type === "close"
      ? Colors.ui.text
      : disabled
        ? Colors.ui.textMuted
        : Colors.blue.medium;

  return (
    <TouchableOpacity
      style={[styles.headerButton, disabled && styles.headerButtonDisabled]}
      onPress={onPress}
      disabled={disabled}
    >
      <Feather name={iconName} size={iconSize} color={iconColor} />
    </TouchableOpacity>
  );
};

interface ModalTitleProps {
  title: string;
}

const ModalTitle = ({ title }: ModalTitleProps) => {
  const { Text } = require("react-native");
  const Colors = useThemeColors();

  return <Text style={[styles.title, { color: Colors.ui.text }]}>{title}</Text>;
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingLeft: 8,
    paddingRight: 16,
    paddingVertical: Platform.OS === "ios" ? 12 : 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerButton: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  headerButtonDisabled: {
    opacity: 0.5,
  },
  headerButtonPlaceholder: {
    width: 48,
    height: 48,
  },
  title: {
    flex: 1,
    fontSize: 17,
    fontWeight: "600",
    textAlign: "center",
  },
  content: {
    flex: 1,
  },
});

export default PageSheetModal;
