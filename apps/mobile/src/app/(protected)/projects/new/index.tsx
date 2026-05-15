import { Feather } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import dayjs from "dayjs";
import { useNavigation, useRouter } from "expo-router";
import { FormFieldLabel, FormSelector } from "features/project";
import React, { useEffect, useLayoutEffect, useState } from "react";
import {
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { HeaderLeft } from "shared/components/navigation/HeaderLeft";
import { FloatingActionButton, PageSheetModal } from "shared/components/ui";
import { toast } from "sonner-native";
import { useCreateProject } from "src/hooks/projects";
import { useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";
import {
  useNewProjectActions,
  useNewProjectCategories,
  useNewProjectDescription,
  useNewProjectFollowers,
  useNewProjectTargetDate,
  useNewProjectTitle,
} from "src/stores/newProjectStore";

export default function NewProjectScreen() {
  const Colors = useThemeColors();
  const router = useRouter();
  const navigation = useNavigation();

  const title = useNewProjectTitle();
  const description = useNewProjectDescription();
  const targetDate = useNewProjectTargetDate();
  const followers = useNewProjectFollowers();
  const categories = useNewProjectCategories();
  const { setTitle, setDescription, setTargetDate, resetProjectState } =
    useNewProjectActions();

  const { createProject, isCreatingProject } = useCreateProject();
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [tempDate, setTempDate] = useState(new Date());

  useEffect(() => {
    resetProjectState();
    mixpanel.track("Page Viewed", { page: "New Project" });
  }, [resetProjectState]);

  useEffect(() => {
    if (showDatePicker) {
      setTempDate(targetDate ?? new Date());
    }
  }, [showDatePicker, targetDate]);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerLeft: () => <HeaderLeft close />,
    });
  }, [navigation]);

  const isValid = title.trim().length > 0;

  const handleCreate = async () => {
    try {
      const project = await createProject({
        title: title.trim(),
        description: description.trim() || undefined,
        targetDate: targetDate ? targetDate.toISOString() : null,
        followerIds: followers.map((f) => f.id),
        categories: categories
          .map((c) => ({ name: c.name.trim(), color: c.color }))
          .filter((c) => c.name.length > 0),
      });
      mixpanel.track("Project Created", {
        projectId: project?.id,
        title: project?.title,
        followersCount: followers.length,
        categoriesCount: categories.length,
      });
      toast.success("Project created");
      resetProjectState();
      router.dismiss();
      router.push(`/projects/${project.id}`);
    } catch (error) {
      mixpanel.track("Error creating project", { error });
      toast.error("Failed to create project");
    }
  };

  return (
    <>
      <KeyboardAwareScrollView
        contentInsetAdjustmentBehavior="automatic"
        style={[styles.scrollView, { backgroundColor: Colors.ui.background }]}
        contentContainerStyle={styles.contentContainer}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        bottomOffset={150}
        showsVerticalScrollIndicator={false}
      >
        <FormFieldLabel label="Project Title" required>
          <TextInput
            style={[
              styles.textInput,
              {
                borderColor: Colors.ui.border,
                color: Colors.ui.text,
                backgroundColor: Colors.ui.card,
              },
            ]}
            placeholder="Enter project title"
            placeholderTextColor={Colors.gray.placeholderText}
            value={title}
            onChangeText={setTitle}
          />
        </FormFieldLabel>

        <FormFieldLabel label="Description">
          <TextInput
            multiline
            numberOfLines={6}
            style={[
              styles.textInput,
              styles.textArea,
              {
                borderColor: Colors.ui.border,
                color: Colors.ui.text,
                backgroundColor: Colors.ui.card,
              },
            ]}
            placeholder="Add context for this project"
            placeholderTextColor={Colors.gray.placeholderText}
            value={description}
            onChangeText={setDescription}
          />
        </FormFieldLabel>

        <FormFieldLabel label="Target completion date">
          <FormSelector
            value={
              targetDate ? dayjs(targetDate).format("MM/DD/YYYY") : undefined
            }
            placeholder="mm/dd/yyyy"
            onPress={() => setShowDatePicker(true)}
            iconName="calendar"
            onClear={() => setTargetDate(null)}
          />
        </FormFieldLabel>

        <FormFieldLabel label="Followers">
          <FormSelector
            value={
              followers.length > 0 ? `${followers.length} selected` : undefined
            }
            placeholder="Add followers"
            onPress={() => router.push("/projects/new/followers")}
            iconName="users"
          />
        </FormFieldLabel>

        <FormFieldLabel label="Categories">
          <FormSelector
            value={
              categories.length > 0 ? `${categories.length} added` : undefined
            }
            placeholder="Add categories"
            onPress={() => router.push("/projects/new/categories")}
            iconName="folder"
          />
        </FormFieldLabel>
      </KeyboardAwareScrollView>

      <FloatingActionButton
        onPress={handleCreate}
        disabled={!isValid || isCreatingProject}
        backgroundColor={Colors.purple.medium}
        icon={<Feather name="check" size={18} color={Colors.white} />}
        label="Create Project"
      />

      {Platform.OS === "android" && showDatePicker && (
        <DateTimePicker
          value={tempDate}
          mode="date"
          display="default"
          onChange={(event, date) => {
            if (event.type === "dismissed") {
              setShowDatePicker(false);
              return;
            }
            if (date && event.type === "set") {
              setShowDatePicker(false);
              setTempDate(date);
              setTargetDate(date);
            }
          }}
        />
      )}

      <PageSheetModal
        visible={showDatePicker && Platform.OS !== "android"}
        onClose={() => setShowDatePicker(false)}
        onConfirm={() => {
          setTargetDate(tempDate);
          setShowDatePicker(false);
        }}
        title="Target completion date"
      >
        <View style={styles.datePickerContent}>
          <View style={styles.datePickerContainer}>
            <DateTimePicker
              value={tempDate}
              mode="date"
              display="inline"
              onChange={(_, date) => date && setTempDate(date)}
            />
          </View>
          {targetDate && (
            <TouchableOpacity
              style={[
                styles.removeDateButton,
                { borderTopColor: Colors.ui.border },
              ]}
              onPress={() => {
                setTargetDate(null);
                setShowDatePicker(false);
              }}
            >
              <Text
                style={[
                  styles.removeDateButtonText,
                  { color: Colors.red.notification },
                ]}
              >
                Remove Target Date
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </PageSheetModal>
    </>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
    marginBottom: Platform.OS === "ios" ? 0 : 24,
  },
  contentContainer: {
    padding: 20,
    paddingBottom: 100,
  },
  textInput: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    fontSize: 15,
  },
  textArea: {
    minHeight: 120,
    textAlignVertical: "top",
  },
  datePickerContent: {
    paddingHorizontal: 24,
    paddingTop: 16,
  },
  datePickerContainer: {
    alignItems: "center",
  },
  removeDateButton: {
    alignItems: "center",
    paddingVertical: 16,
    marginTop: 16,
    borderTopWidth: 1,
  },
  removeDateButtonText: {
    fontSize: 16,
    fontWeight: "500",
  },
});
