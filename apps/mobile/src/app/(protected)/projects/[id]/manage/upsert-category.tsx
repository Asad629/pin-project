import type { ProjectCategory } from "@pin/contracts/entities";
import axios from "axios";
import { router, Stack, useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Colors from "shared/colors";
import { BackButton, InputField } from "shared/components";
import { toast } from "sonner-native";
import { useProjectCategories } from "src/hooks/projects";
import { useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";

const COLORS = [
  Colors.blue.medium,
  Colors.green.markComplete,
  Colors.orange.medium,
  Colors.red.notification,
  Colors.purple.medium,
  Colors.pink.medium,
  Colors.yellow.medium,
  Colors.gray.dark,
  Colors.green.online,
];

export default function UpsertCategoryScreen() {
  const themeColors = useThemeColors();
  const { id: projectId, categoryId } = useLocalSearchParams<{
    id: string;
    categoryId?: string;
  }>();
  const [categoryName, setCategoryName] = useState("");
  const [currentColor, setCurrentColor] = useState(COLORS[0]);
  const [isSaving, setIsSaving] = useState(false);
  const [selectedCategory, setSelectedCategory] =
    useState<ProjectCategory | null>(null);
  const canSubmit = Boolean(categoryName.trim());

  const { categories, createProjectCategory, updateProjectCategory } =
    useProjectCategories(projectId);

  useEffect(() => {
    mixpanel.track("Page Viewed", { page: "Upsert Project Category" });
  }, []);

  useEffect(() => {
    if (categoryId && categories?.length) {
      setSelectedCategory(categories.find((c) => c.id === categoryId) ?? null);
    }
  }, [categories]);

  useEffect(() => {
    if (selectedCategory) {
      setCategoryName(selectedCategory.name);
      setCurrentColor(selectedCategory.color);
    }
  }, [selectedCategory]);

  const handleSave = async () => {
    try {
      setIsSaving(true);
      const data = { name: categoryName, color: currentColor };

      if (categoryId) {
        await updateProjectCategory({ projectId, categoryId, category: data });
      } else {
        await createProjectCategory({ projectId, category: data });
      }

      mixpanel.track(`${categoryId ? "Updated" : "Created"} project category`, {
        projectId,
        categoryName,
      });
      toast.success(`Category ${categoryId ? "updated" : "created"}`);
      router.back();
    } catch (error) {
      const detail =
        axios.isAxiosError(error) && error.response?.status === 409
          ? error.response.data.message
          : "";
      toast.error(
        `Failed to ${categoryId ? "update" : "create"} category${detail ? `: ${detail}` : ""}`,
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <Stack.Screen
        options={{
          headerLeft: () => <BackButton />,
          headerRight: () => (
            <Pressable disabled={!canSubmit || isSaving} onPress={handleSave}>
              <Text
                style={[
                  styles.headerButton,
                  {
                    color:
                      canSubmit && !isSaving
                        ? themeColors.blue.medium
                        : themeColors.ui.textMuted,
                  },
                ]}
              >
                Save
              </Text>
            </Pressable>
          ),
          title: categoryId ? "Edit Category" : "Add Category",
          headerShadowVisible: false,
        }}
      />
      <View
        style={[
          styles.container,
          { backgroundColor: themeColors.ui.background },
        ]}
      >
        <View style={[styles.card, { backgroundColor: themeColors.ui.card }]}>
          <View style={styles.field}>
            <Text style={[styles.label, { color: themeColors.ui.text }]}>
              Category Name *
            </Text>
            <InputField
              onChangeText={setCategoryName}
              value={categoryName}
              placeholder="e.g., IT Infrastructure"
              style={[styles.input, { borderColor: themeColors.ui.separator }]}
            />
          </View>
          <View style={styles.field}>
            <Text style={[styles.label, { color: themeColors.ui.text }]}>
              Color
            </Text>
            <View style={styles.colors}>
              {COLORS.map((color) => (
                <TouchableOpacity
                  key={color}
                  onPress={() => setCurrentColor(color)}
                  style={[
                    styles.colorOuter,
                    currentColor === color && { borderColor: color },
                  ]}
                >
                  <View
                    style={[styles.colorInner, { backgroundColor: color }]}
                  />
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  card: {
    padding: 16,
    borderRadius: 10,
    gap: 16,
  },
  field: {
    gap: 6,
  },
  label: {
    fontWeight: "600",
  },
  input: {
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
  },
  colors: {
    flexDirection: "row",
    gap: 4,
    flexWrap: "wrap",
  },
  colorOuter: {
    width: 48,
    height: 48,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: "transparent",
    alignItems: "center",
    justifyContent: "center",
  },
  colorInner: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  headerButton: {
    fontSize: 16,
    fontWeight: "600",
  },
});
