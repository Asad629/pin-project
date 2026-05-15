import { Ionicons } from "@expo/vector-icons";
import type { Department } from "@pin/contracts/entities";
import * as Haptics from "expo-haptics";
import React from "react";
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Divider from "shared/components/ui/Divider";
import PageSheetModal from "shared/components/ui/PageSheetModal";
import { useThemeColors } from "src/hooks/useThemeColors";
import DepartmentIcon from "../Departments/DepartmentIcon";

interface PinOption {
  id: string;
  name: string;
  department?: Department;
}

interface PinSelectionModalProps {
  isVisible: boolean;
  onDismiss: () => void;
  pins: PinOption[];
  onPinSelect: (pinId: string) => void;
}

const PinSelectionModal = ({
  isVisible,
  onDismiss,
  pins,
  onPinSelect,
}: PinSelectionModalProps) => {
  const Colors = useThemeColors();

  const renderPinItem = ({ item }: { item: PinOption }) => (
    <TouchableOpacity
      key={item.id}
      style={styles.pinRow}
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onPinSelect(item.id);
        onDismiss();
      }}
    >
      <DepartmentIcon department={item.department} />
      <View style={styles.pinContent}>
        <Text
          style={[styles.pinName, { color: Colors.ui.text }]}
          numberOfLines={2}
        >
          {item.name}
        </Text>
        {item.department && (
          <Text
            style={[styles.departmentName, { color: Colors.ui.textMuted }]}
            numberOfLines={1}
          >
            {item.department.name}
          </Text>
        )}
      </View>
      <Ionicons name="chevron-forward" size={16} color={Colors.ui.textMuted} />
    </TouchableOpacity>
  );

  return (
    <PageSheetModal
      visible={isVisible}
      onClose={onDismiss}
      title="Select Pin"
      showConfirmButton={false}
    >
      <View
        style={[
          styles.subtitleContainer,
          { backgroundColor: Colors.iconBg.blue },
        ]}
      >
        <Text style={[styles.subtitle, { color: Colors.ui.textSecondary }]}>
          {pins.length} pins found at this location
        </Text>
      </View>

      <FlatList
        data={pins}
        renderItem={renderPinItem}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <Divider />}
        contentContainerStyle={styles.listContent}
        style={styles.list}
      />
    </PageSheetModal>
  );
};

const styles = StyleSheet.create({
  subtitleContainer: {
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  subtitle: {
    fontSize: 13,
    fontWeight: "500",
    textAlign: "center",
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingBottom: 50,
  },
  pinRow: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    alignItems: "center",
    gap: 12,
    flexDirection: "row",
    overflow: "hidden",
  },
  pinContent: {
    flex: 1,
  },
  pinName: {
    fontSize: 16,
    fontWeight: "500",
    marginBottom: 2,
  },
  departmentName: {
    fontSize: 12,
  },
});

export default PinSelectionModal;
