import { Feather } from "@expo/vector-icons";
import type { Project } from "@pin/contracts/entities";
import type { UpdateProjectRequest } from "@pin/contracts/projects";
import DateTimePicker from "@react-native-community/datetimepicker";
import dayjs from "dayjs";
import { useLocalSearchParams, useRouter } from "expo-router";
import { FormFieldLabel, FormSelector } from "features/project";
import React, { useCallback, useEffect, useState } from "react";
import {
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { FloatingActionButton, PageSheetModal } from "shared/components/ui";
import { toast } from "sonner-native";
import { useProjectDetails } from "src/hooks/projects";
import { useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";

type ProjectFormState = {
  title: string;
  description: string;
  targetDate?: Project["targetDate"] | Date;
};

export default function FormData() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const Colors = useThemeColors();
  const [formData, setFormData] = useState<ProjectFormState>({
    title: "",
    description: "",
  });
  const [tempDate, setTempDate] = useState(new Date());
  const [showTargetDate, setShowTargetDate] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const { project, updateProject } = useProjectDetails(id?.toString() ?? "");

  useEffect(() => {
    mixpanel.track("Page Viewed", { page: "Edit Project" });
  }, []);

  useEffect(() => {
    if (project) {
      setFormData({
        title: project.title,
        description: project.description ?? "",
        targetDate: project.targetDate,
      });
    }
  }, [project]);

  const handleConfirmPickedDate = () => {
    handleFormUpdate("targetDate", tempDate);
    setShowTargetDate(false);
  };

  const isFormValid = Boolean(formData.title?.trim());

  const handleFormUpdate = useCallback(
    <TKey extends keyof ProjectFormState>(
      name: TKey,
      value: ProjectFormState[TKey],
    ) => {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    },
    [],
  );

  const handleUpdate = async () => {
    try {
      setIsLoading(true);
      const targetDate =
        formData.targetDate instanceof Date
          ? formData.targetDate.toISOString()
          : (formData.targetDate ?? null);
      const updateRequest: UpdateProjectRequest = {
        title: formData.title.trim(),
        description: formData.description,
        targetDate,
      };
      const response = await updateProject?.(updateRequest);
      mixpanel.track("Project Updated", {
        projectId: response?.id,
        title: response?.title,
      });
      toast.success("Project updated successfully");
      router.back();
    } catch (error) {
      mixpanel.track("Error updating project", { error });
      toast.error("Failed to update project");
    } finally {
      setIsLoading(false);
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
            value={formData.title}
            onChangeText={(value) => handleFormUpdate("title", value)}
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
            value={formData.description}
            onChangeText={(value) => handleFormUpdate("description", value)}
          />
        </FormFieldLabel>

        <FormFieldLabel label="Target completion date">
          <FormSelector
            value={
              formData?.targetDate
                ? dayjs(formData.targetDate).format("MM/DD/YYYY")
                : undefined
            }
            placeholder="mm/dd/yyyy"
            onPress={() => setShowTargetDate(true)}
            iconName="calendar"
            onClear={() => handleFormUpdate("targetDate", undefined)}
          />
        </FormFieldLabel>
      </KeyboardAwareScrollView>

      <FloatingActionButton
        onPress={handleUpdate}
        disabled={!isFormValid || isLoading}
        backgroundColor={Colors.purple.medium}
        icon={<Feather name="check" size={18} color={Colors.white} />}
        label="Update Project"
      />

      {Platform.OS === "android" && showTargetDate && (
        <DateTimePicker
          value={new Date(project?.targetDate ?? tempDate)}
          mode="date"
          display="default"
          onChange={(event, date) => {
            if (event.type === "dismissed") {
              setShowTargetDate(false);
              return;
            }
            if (date && event.type === "set") {
              setShowTargetDate(false);
              setTempDate(date);
              handleFormUpdate("targetDate", date);
            }
          }}
        />
      )}

      <PageSheetModal
        visible={showTargetDate && Platform.OS !== "android"}
        onClose={() => setShowTargetDate(false)}
        onConfirm={handleConfirmPickedDate}
        title="Target completion date"
      >
        <View style={styles.datePickerContent}>
          <View style={styles.datePickerContainer}>
            <DateTimePicker
              value={new Date(project?.targetDate ?? tempDate)}
              mode="date"
              display="inline"
              onChange={(_, date) => date && setTempDate(date)}
            />
          </View>
          {formData?.targetDate && (
            <TouchableOpacity
              style={[
                styles.removeDateButton,
                { borderTopColor: Colors.ui.border },
              ]}
              onPress={() => {
                handleFormUpdate("targetDate", undefined);
                setShowTargetDate(false);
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
