import { Feather } from "@expo/vector-icons";
import type { Department } from "@pin/contracts/entities";
import { useLocalSearchParams, useNavigation, useRouter } from "expo-router";
import { useDepartmentsData } from "hooks";
import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import {
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { DepartmentIcon, HeaderWithSearch } from "shared/components";
import { useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";
import { useEquipmentFormActions, useSelectedDepartments } from "stores";

export default function SelectDepartmentScreen() {
  const Colors = useThemeColors();
  const navigation = useNavigation();
  const router = useRouter();
  const { id: equipmentId } = useLocalSearchParams<{ id: string }>();
  const { data: departments } = useDepartmentsData();
  const selectedDepartments = useSelectedDepartments();
  const { setSelectedDepartments } = useEquipmentFormActions();
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    mixpanel.track("Page Viewed", {
      page: "Select Department for Equipment Edit",
    });
  }, []);

  useLayoutEffect(() => {
    const headerRight = () => (
      <Pressable
        onPress={() => router.back()}
        hitSlop={8}
        style={({ pressed }) => [
          styles.doneButton,
          { opacity: pressed ? 0.5 : 1 },
        ]}
      >
        <Text style={[styles.doneButtonText, { color: Colors.blue.medium }]}>
          Save
        </Text>
      </Pressable>
    );

    if (Platform.OS === "ios") {
      navigation.setOptions({
        title: "Select Departments",
        headerRight,
        headerSearchBarOptions: {
          placeholder: "Search departments",
          onChangeText: (event) => setSearchQuery(event.nativeEvent.text),
          onCancelButtonPress: () => setSearchQuery(""),
          hideNavigationBar: false,
          hideWhenScrolling: false,
        },
      });
    } else {
      navigation.setOptions({
        headerLeft: () => (
          <HeaderWithSearch
            title="Select Departments"
            searchPlaceholder="Search departments"
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
          />
        ),
        headerRight,
        headerTitle: () => null,
        headerStyle: {
          height: 100,
        },
      });
    }
  }, [navigation, router, searchQuery, Colors.blue.medium]);

  const filteredDepartments = useMemo(() => {
    if (!searchQuery.trim()) {
      return departments;
    }
    const query = searchQuery.toLowerCase();
    return (
      departments?.filter((dept) => dept.name.toLowerCase().includes(query)) ||
      []
    );
  }, [departments, searchQuery]);

  const selectedIds = useMemo(
    () => new Set(selectedDepartments.map((d) => d.id)),
    [selectedDepartments],
  );

  const handleToggle = (department: Department) => {
    const isSelected = selectedIds.has(department.id);
    const next = isSelected
      ? selectedDepartments.filter((d) => d.id !== department.id)
      : [...selectedDepartments, department];
    setSelectedDepartments(next);

    mixpanel.track("Equipment Department Toggled", {
      departmentId: department.id,
      departmentName: department.name,
      action: isSelected ? "removed" : "added",
      context: "edit",
      equipmentId,
    });
  };

  const renderDepartmentItem = ({ item }: { item: Department }) => {
    const isSelected = selectedIds.has(item.id);

    return (
      <TouchableOpacity
        style={styles.departmentRow}
        onPress={() => handleToggle(item)}
      >
        <DepartmentIcon department={item} />
        <View style={styles.departmentContent}>
          <Text style={[styles.departmentText, { color: Colors.ui.text }]}>
            {item.name}
          </Text>
        </View>
        {isSelected && (
          <Feather name="check" size={24} color={Colors.blue.medium} />
        )}
      </TouchableOpacity>
    );
  };

  const keyExtractor = (item: Department) => item.id;

  return (
    <FlatList
      contentInsetAdjustmentBehavior="automatic"
      style={{ backgroundColor: Colors.ui.card }}
      data={filteredDepartments}
      renderItem={renderDepartmentItem}
      keyExtractor={keyExtractor}
      ItemSeparatorComponent={() => (
        <View style={[styles.divider, { backgroundColor: Colors.ui.border }]} />
      )}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      showsVerticalScrollIndicator={false}
    />
  );
}

const styles = StyleSheet.create({
  departmentRow: {
    paddingVertical: 16,
    paddingHorizontal: 16,
    alignItems: "center",
    gap: 12,
    flexDirection: "row",
  },
  departmentContent: {
    flex: 1,
  },
  departmentText: {
    fontSize: 15,
    fontWeight: "500",
  },
  divider: {
    height: 1,
    marginLeft: 60,
  },
  doneButton: {
    paddingHorizontal: 8,
  },
  doneButtonText: {
    fontSize: 16,
    fontWeight: "600",
  },
});
