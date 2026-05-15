import { Feather, Ionicons } from "@expo/vector-icons";
import React, { ReactNode, useRef } from "react";
import { StyleSheet, TouchableOpacity, ViewStyle } from "react-native";
import { Swipeable } from "react-native-gesture-handler";
import { useThemeColors } from "src/hooks/useThemeColors";

interface SwipeableRowProps {
  children: ReactNode;
  onDelete?: () => void;
  onMarkAsRead?: () => void;
  onMarkAsUnread?: () => void;
  onPress?: () => void;
  isRead?: boolean;
  canDelete?: boolean;
  canMarkAsRead?: boolean;
  setOpenSwipeableRef?: (ref: Swipeable | null, index?: number) => void;
  index?: number;
  buttonStyle?: ViewStyle;
}

const SwipeableRow = ({
  children,
  onDelete,
  onMarkAsRead,
  onMarkAsUnread,
  onPress,
  isRead = false,
  canDelete = false,
  canMarkAsRead = false,
  setOpenSwipeableRef,
  index,
  buttonStyle,
}: SwipeableRowProps) => {
  const Colors = useThemeColors();
  const swipeableRef = useRef<Swipeable | null>(null);

  const handleMarkAsRead = () => {
    swipeableRef.current?.close();
    onMarkAsRead?.();
  };

  const handleMarkAsUnread = () => {
    swipeableRef.current?.close();
    onMarkAsUnread?.();
  };

  const handleDelete = () => {
    swipeableRef.current?.close();
    onDelete?.();
  };

  const handleSwipeableOpen = () => {
    if (setOpenSwipeableRef && index !== undefined) {
      setOpenSwipeableRef(swipeableRef.current, index);
    }
  };

  const renderLeftActions = () => {
    if (!canMarkAsRead) return undefined;

    return (
      <TouchableOpacity
        style={[
          styles.baseActionButton,
          { backgroundColor: Colors.blue.medium, marginLeft: 16 },
          buttonStyle,
        ]}
        onPress={isRead ? handleMarkAsUnread : handleMarkAsRead}
      >
        <Ionicons
          name={isRead ? "mail-unread-outline" : "mail-open-outline"}
          size={22}
          color="#FFFFFF"
        />
      </TouchableOpacity>
    );
  };

  const renderRightActions = () => {
    if (!canDelete) return undefined;

    return (
      <TouchableOpacity
        style={[
          styles.baseActionButton,
          { backgroundColor: Colors.red.notification, marginRight: 16 },
          buttonStyle,
        ]}
        onPress={handleDelete}
      >
        <Feather name="trash-2" size={20} color="#FFFFFF" />
      </TouchableOpacity>
    );
  };

  return (
    <Swipeable
      ref={swipeableRef}
      friction={2}
      leftThreshold={40}
      rightThreshold={40}
      onSwipeableOpen={handleSwipeableOpen}
      renderLeftActions={renderLeftActions}
      renderRightActions={renderRightActions}
    >
      {onPress ? (
        <TouchableOpacity onPress={onPress} activeOpacity={1}>
          {children}
        </TouchableOpacity>
      ) : (
        children
      )}
    </Swipeable>
  );
};

const styles = StyleSheet.create({
  baseActionButton: {
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "center",
    width: 60,
    borderRadius: 8,
    height: 60,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
});

export default SwipeableRow;
