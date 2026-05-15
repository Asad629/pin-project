import { Feather } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import React from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useIsDarkMode, useThemeColors } from "src/hooks/useThemeColors";

interface BottomInfoProps {
  title?: string | null;
  description: string;
  level?: string | null;
  label?: string;
  labelColor?: string;
  buttonText: string;
  buttonColor?: string;
  onButtonPress: () => void;
  isLoading?: boolean;
  isErrorLocationName?: boolean;
}

const BottomInfo = ({
  title,
  description,
  level,
  label = "PIN",
  labelColor,
  buttonText,
  buttonColor,
  onButtonPress,
  isLoading,
  isErrorLocationName,
}: BottomInfoProps) => {
  const Colors = useThemeColors();
  const isDark = useIsDarkMode();
  const insets = useSafeAreaInsets();
  const hasLocation = Boolean(description);
  const isDisabled = isLoading || isErrorLocationName || !hasLocation;
  const bottomPosition = Math.max(insets.bottom, 16);
  const resolvedButtonColor = buttonColor ?? Colors.blue.medium;

  return (
    <View style={[styles.container, { bottom: bottomPosition }]}>
      <View style={[styles.infoCard, styles.innerContainer]}>
        {Platform.OS === "ios" ? (
          <BlurView
            intensity={80}
            tint={isDark ? "dark" : "light"}
            style={styles.blurBackground}
          />
        ) : (
          <View
            style={[
              styles.androidBackground,
              { backgroundColor: Colors.ui.card },
            ]}
          />
        )}
        <View style={styles.infoContent}>
          {title && (
            <Text
              style={[
                styles.label,
                { color: Colors.ui.textMuted },
                labelColor && { color: labelColor },
              ]}
            >
              {label}
            </Text>
          )}
          <Text
            style={[styles.title, { color: Colors.ui.text }]}
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {title || "Select a location"}
          </Text>
          {hasLocation && (
            <View style={styles.locationContainer}>
              <Text
                style={[styles.locationText, { color: Colors.blue.medium }]}
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                {description}
              </Text>
              {level && (
                <Text
                  style={[styles.levelText, { color: Colors.ui.textMuted }]}
                >
                  {level}
                </Text>
              )}
            </View>
          )}
          {!hasLocation && (
            <Text style={[styles.placeholder, { color: Colors.ui.textMuted }]}>
              Tap on the map to select a location
            </Text>
          )}
        </View>
      </View>

      {hasLocation && (
        <Pressable
          style={[styles.fab, styles.innerContainer]}
          onPress={onButtonPress}
          disabled={isDisabled}
        >
          <View
            style={[
              styles.fabContent,
              {
                backgroundColor: isLoading
                  ? Colors.ui.textMuted
                  : resolvedButtonColor,
              },
            ]}
          >
            {isLoading ? (
              <ActivityIndicator size="small" color="white" />
            ) : (
              <>
                <Feather name="check" size={18} color="white" />
                <Text style={styles.fabText}>{buttonText}</Text>
              </>
            )}
          </View>
        </Pressable>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    left: 0,
    right: 0,
    paddingHorizontal: 16,
    alignItems: "center",
    gap: 12,
    zIndex: 100,
  },
  innerContainer: {
    width: "100%",
    maxWidth: 400,
  },
  infoCard: {
    borderRadius: 16,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  blurBackground: {
    ...StyleSheet.absoluteFillObject,
  },
  androidBackground: {
    ...StyleSheet.absoluteFillObject,
  },
  infoContent: {
    padding: 16,
    gap: 4,
  },
  label: {
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
    letterSpacing: -0.3,
  },
  locationContainer: {
    marginTop: 4,
    gap: 2,
  },
  locationText: {
    fontSize: 13,
    fontWeight: "500",
  },
  levelText: {
    fontSize: 12,
  },
  placeholder: {
    fontSize: 13,
    marginTop: 2,
  },
  fab: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  fabContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
    paddingVertical: 14,
    gap: 10,
    borderRadius: 20,
  },
  fabText: {
    fontSize: 16,
    fontWeight: "600",
    color: "white",
  },
});

export default BottomInfo;
