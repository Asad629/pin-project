import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import { StyleSheet, Text, TouchableOpacity } from "react-native";
import Colors from "shared/colors";

interface BackButtonProps {
  label?: string;
  color?: string;
  icon?: "back" | "close";
}

const BackButton = ({ label, color = Colors.black, icon }: BackButtonProps) => {
  const router = useRouter();
  return (
    <TouchableOpacity onPress={() => router.back()} style={styles.container}>
      <Ionicons
        name={icon === "back" ? "chevron-back-outline" : "close"}
        size={32}
        color={color}
      />
      {label && <Text>{label}</Text>}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    gap: 12,
  },
});

export default BackButton;
