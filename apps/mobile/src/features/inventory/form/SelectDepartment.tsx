import { Feather } from "@expo/vector-icons";
import type { Department } from "@pin/contracts/entities";
import { useNavigation, useRouter } from "expo-router";
import { useDepartmentsData } from "hooks";
import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import {
  FlatList,
  Keyboard,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import type { ColorPalette } from "shared/colors";
import { DepartmentIcon, HeaderWithSearch } from "shared/components";
import { useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";
import { useInventoryFormStore } from "stores";

export default function SelectDepartment() {
  const colors = useThemeColors();
  const dynamicStyles = useMemo(() => createStyles(colors), [colors]);
  const router = useRouter();
  const navigation = useNavigation();

  const { data: departments } = useDepartmentsData();

  const selectedDepartment = useInventoryFormStore(
    (state) => state.state.selectedDepartment,
  );
  const { setSelectedDepartment } = useInventoryFormStore(
    (state) => state.actions,
  );

  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    mixpanel.track("Page Viewed", { page: "Select Department for Inventory" });
  }, []);

  useLayoutEffect(() => {
    if (Platform.OS === "ios") {
      navigation.setOptions({
        title: "Select Department",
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
            title="Select Department"
            searchPlaceholder="Search departments"
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
          />
        ),
        headerTitle: () => null,
        headerStyle: {
          height: 100,
        },
      });
    }
  }, [navigation, searchQuery]);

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

  const handleSelect = (department: Department) => {
    setSelectedDepartment(department);

    mixpanel.track("Inventory Department Selected", {
      departmentId: department.id,
      departmentName: department.name,
    });

    Keyboard.dismiss();
    router.back();
  };

  const renderDepartmentItem = ({ item }: { item: Department }) => {
    const isSelected = selectedDepartment?.id === item.id;

    return (
      <TouchableOpacity
        style={styles.departmentRow}
        onPress={() => handleSelect(item)}
      >
        <DepartmentIcon department={item} />
        <View style={styles.departmentContent}>
          <Text style={dynamicStyles.departmentText}>{item.name}</Text>
        </View>
        {isSelected && (
          <Feather name="check" size={24} color={colors.blue.medium} />
        )}
      </TouchableOpacity>
    );
  };

  const keyExtractor = (item: Department) => item.id;

  return (
    <FlatList
      contentInsetAdjustmentBehavior="automatic"
      style={{ backgroundColor: "white" }}
      data={filteredDepartments}
      renderItem={renderDepartmentItem}
      keyExtractor={keyExtractor}
      ItemSeparatorComponent={() => <View style={dynamicStyles.divider} />}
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
});

const createStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    departmentText: {
      fontSize: 15,
      fontWeight: "500",
      color: colors.gray.darkest,
    },
    divider: {
      height: 1,
      backgroundColor: colors.gray.divider,
      marginLeft: 60,
    },
  });
