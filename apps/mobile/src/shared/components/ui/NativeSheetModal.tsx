import React, { ReactNode, useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  Easing,
  KeyboardAvoidingView,
  Modal,
  PanResponder,
  Platform,
  Pressable,
  StyleSheet,
  View,
  ViewStyle,
  useWindowDimensions,
} from "react-native";
import { useThemeColors } from "src/hooks/useThemeColors";

interface NativeSheetModalProps {
  visible: boolean;
  onClose: () => void;
  children: ReactNode;
  maxHeight?: number;
  panelStyle?: ViewStyle | ViewStyle[];
  contentStyle?: ViewStyle | ViewStyle[];
}

const DISMISS_DISTANCE = 72;
const DISMISS_VELOCITY = 0.9;
const BACKDROP_ANIMATION_DURATION = 160;
const SHEET_OPEN_DURATION = 260;
const SHEET_CLOSE_DURATION = 210;

const NativeSheetModal = ({
  visible,
  onClose,
  children,
  maxHeight,
  panelStyle,
  contentStyle,
}: NativeSheetModalProps) => {
  const Colors = useThemeColors();
  const { height } = useWindowDimensions();
  const [isMounted, setIsMounted] = useState(visible);
  const backdropOpacity = useRef(new Animated.Value(0)).current;
  const sheetTranslateY = useRef(new Animated.Value(height)).current;
  const dragTranslateY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      setIsMounted(true);
    }
  }, [visible]);

  useEffect(() => {
    if (!isMounted) {
      return;
    }

    if (visible) {
      backdropOpacity.setValue(0);
      sheetTranslateY.setValue(height);
      dragTranslateY.setValue(0);

      Animated.parallel([
        Animated.timing(backdropOpacity, {
          toValue: 1,
          duration: BACKDROP_ANIMATION_DURATION,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(sheetTranslateY, {
          toValue: 0,
          duration: SHEET_OPEN_DURATION,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start();
      return;
    }

    Animated.parallel([
      Animated.timing(backdropOpacity, {
        toValue: 0,
        duration: BACKDROP_ANIMATION_DURATION,
        easing: Easing.in(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(sheetTranslateY, {
        toValue: height,
        duration: SHEET_CLOSE_DURATION,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start(({ finished }) => {
      if (finished) {
        dragTranslateY.setValue(0);
        setIsMounted(false);
      }
    });
  }, [
    backdropOpacity,
    dragTranslateY,
    height,
    isMounted,
    sheetTranslateY,
    visible,
  ]);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: (_, gestureState) =>
          gestureState.dy > 4 &&
          Math.abs(gestureState.dy) > Math.abs(gestureState.dx),
        onPanResponderMove: (_, gestureState) => {
          dragTranslateY.setValue(Math.max(0, gestureState.dy));
        },
        onPanResponderRelease: (_, gestureState) => {
          if (
            gestureState.dy > DISMISS_DISTANCE ||
            gestureState.vy > DISMISS_VELOCITY
          ) {
            onClose();
            return;
          }

          Animated.spring(dragTranslateY, {
            toValue: 0,
            useNativeDriver: true,
            damping: 22,
            stiffness: 260,
          }).start();
        },
        onPanResponderTerminate: () => {
          Animated.spring(dragTranslateY, {
            toValue: 0,
            useNativeDriver: true,
            damping: 22,
            stiffness: 260,
          }).start();
        },
      }),
    [dragTranslateY, onClose],
  );

  if (!isMounted) {
    return null;
  }

  return (
    <Modal
      visible={isMounted}
      animationType="none"
      transparent
      presentationStyle="overFullScreen"
      statusBarTranslucent
      hardwareAccelerated
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Animated.View style={[styles.backdrop, { opacity: backdropOpacity }]}>
          <Pressable
            accessibilityLabel="Dismiss filters"
            accessibilityRole="button"
            style={styles.backdropPressable}
            onPress={onClose}
          />
        </Animated.View>
        <KeyboardAvoidingView
          pointerEvents="box-none"
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={styles.keyboardAvoidingView}
        >
          <Animated.View
            style={[
              styles.panel,
              {
                backgroundColor: Colors.ui.card,
                maxHeight: maxHeight ?? Math.round(height * 0.82),
                transform: [
                  { translateY: Animated.add(sheetTranslateY, dragTranslateY) },
                ],
              },
              panelStyle,
            ]}
          >
            <View
              accessible
              accessibilityLabel="Dismiss filters"
              accessibilityRole="button"
              onAccessibilityTap={onClose}
              style={styles.handleHitArea}
              {...panResponder.panHandlers}
            >
              <View
                style={[
                  styles.handleIndicator,
                  { backgroundColor: Colors.ui.separator },
                ]}
              />
            </View>
            <View style={[styles.content, contentStyle]}>{children}</View>
          </Animated.View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  backdropPressable: {
    flex: 1,
  },
  keyboardAvoidingView: {
    flex: 1,
    justifyContent: "flex-end",
  },
  panel: {
    width: "100%",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    overflow: "hidden",
  },
  handleHitArea: {
    height: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  handleIndicator: {
    width: 40,
    height: 4,
    borderRadius: 2,
  },
  content: {
    flexShrink: 1,
  },
});

export default NativeSheetModal;
