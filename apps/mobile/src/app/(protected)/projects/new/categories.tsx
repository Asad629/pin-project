import { Feather } from "@expo/vector-icons";
import { useNavigation, useRouter } from "expo-router";
import React, { useLayoutEffect, useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useThemeColors } from "src/hooks/useThemeColors";
import {
  useNewProjectActions,
  useNewProjectCategories,
} from "src/stores/newProjectStore";

const DEFAULT_CATEGORY_COLORS = [
  "#3B82F6",
  "#10B981",
  "#F59E0B",
  "#EF4444",
  "#8B5CF6",
  "#EC4899",
];

export default function NewProjectCategoriesScreen() {
  const Colors = useThemeColors();
  const router = useRouter();
  const navigation = useNavigation();
  const stored = useNewProjectCategories();
  const { setCategories } = useNewProjectActions();
  const [drafts, setDrafts] = useState(stored);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <Pressable
          style={styles.headerButton}
          onPress={() => {
            const cleaned = drafts
              .map((c) => ({ name: c.name.trim(), color: c.color }))
              .filter((c) => c.name.length > 0);
            setCategories(cleaned);
            router.back();
          }}
        >
          <Text
            style={[styles.headerButtonText, { color: Colors.blue.medium }]}
          >
            Save
          </Text>
        </Pressable>
      ),
    });
  }, [drafts, navigation, router, setCategories, Colors]);

  const addRow = () => {
    setDrafts((prev) => [
      ...prev,
      {
        name: "",
        color:
          DEFAULT_CATEGORY_COLORS[prev.length % DEFAULT_CATEGORY_COLORS.length],
      },
    ]);
  };

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      style={[styles.scroll, { backgroundColor: Colors.ui.background }]}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={[styles.helper, { color: Colors.ui.textSecondary }]}>
        Optional groups to organize project pins. You can add more later.
      </Text>

      {drafts.map((cat, index) => (
        <View
          key={index}
          style={[
            styles.row,
            { backgroundColor: Colors.ui.card, borderColor: Colors.ui.border },
          ]}
        >
          <View
            style={[
              styles.colorSwatch,
              { backgroundColor: cat.color, borderColor: Colors.ui.border },
            ]}
          />
          <TextInput
            value={cat.name}
            onChangeText={(value) =>
              setDrafts((prev) =>
                prev.map((c, i) => (i === index ? { ...c, name: value } : c)),
              )
            }
            placeholder="Category name"
            placeholderTextColor={Colors.gray.placeholderText}
            style={[styles.input, { color: Colors.ui.text }]}
          />
          <Pressable
            onPress={() =>
              setDrafts((prev) => prev.filter((_, i) => i !== index))
            }
            hitSlop={8}
          >
            <Feather name="trash-2" size={18} color={Colors.ui.textSecondary} />
          </Pressable>
        </View>
      ))}

      <Pressable
        style={[
          styles.addButton,
          { borderColor: Colors.ui.border, backgroundColor: Colors.ui.card },
        ]}
        onPress={addRow}
      >
        <Feather name="plus" size={16} color={Colors.purple.medium} />
        <Text style={[styles.addButtonText, { color: Colors.purple.medium }]}>
          Add category
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: Platform.OS === "ios" ? 40 : 80,
    gap: 12,
  },
  helper: {
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 4,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  colorSwatch: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1,
  },
  input: {
    flex: 1,
    fontSize: 15,
  },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: "dashed",
    marginTop: 8,
  },
  addButtonText: {
    fontSize: 15,
    fontWeight: "600",
  },
  headerButton: {
    paddingHorizontal: 8,
    paddingVertical: 8,
    minWidth: 44,
    alignItems: "center",
  },
  headerButtonText: {
    fontSize: 16,
    fontWeight: "600",
  },
});
