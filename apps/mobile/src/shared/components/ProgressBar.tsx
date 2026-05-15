import React from "react";
import { StyleSheet, View, ViewStyle } from "react-native";
import Colors from "shared/colors";

interface ProgressBarProps {
  total: number;
  totalCompleted: number;
  style?: ViewStyle;
}

const ProgressBar = ({ total, totalCompleted, style }: ProgressBarProps) => {
  const percentage =
    total > 0 ? Math.min(Math.max((totalCompleted / total) * 100, 0), 100) : 0;

  return (
    <View style={[styles.container, style]}>
      <View style={[styles.fill, { width: `${percentage}%` }]} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    height: 5,
    width: "100%",
    backgroundColor: Colors.gray.light,
    borderRadius: 2,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    backgroundColor: Colors.green.complete,
    borderRadius: 2,
  },
});

export default ProgressBar;
