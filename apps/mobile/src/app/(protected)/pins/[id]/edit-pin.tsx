import { useLocalSearchParams, useNavigation } from "expo-router";
import { usePinDetails } from "hooks";
import React, {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Keyboard,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import type { ColorPalette } from "shared/colors";
import { discardAlert } from "shared/components/alerts";
import {
  RecurringScopeModal,
  UpdateScope,
  formatInstanceDate,
  getEditScopeOptions,
} from "shared/components/modals";
import Spinner from "shared/components/ui/Spinner";
import { useThemeColors } from "src/hooks/useThemeColors";

const EditTitleAndDescriptionScreen = () => {
  const { id: pinId } = useLocalSearchParams<{ id: string }>();
  const navigation = useNavigation();
  const { pin: pinDetails, updatePin } = usePinDetails(pinId);
  const colors = useThemeColors();
  const dynamicStyles = useMemo(() => createStyles(colors), [colors]);

  const [title, setTitle] = useState(pinDetails?.title || "");
  const [description, setDescription] = useState(pinDetails?.description || "");
  const [isLoading, setIsLoading] = useState(false);
  const [showRecurringModal, setShowRecurringModal] = useState(false);
  const savedRef = useRef(false);

  useEffect(() => {
    if (pinDetails) {
      setTitle(pinDetails.title || "");
      setDescription(pinDetails.description || "");
    }
  }, [pinDetails]);

  const hasChanges =
    title !== (pinDetails?.title || "") ||
    description !== (pinDetails?.description || "");

  const isChildRecurringPin = !!pinDetails?.recurrenceId;

  const performUpdate = async (scope?: UpdateScope) => {
    if (!pinDetails?.id) return;

    setIsLoading(true);

    try {
      const originalTitle = pinDetails?.title ?? "";
      const originalDescription = pinDetails?.description ?? "";

      const titleChanged = title !== originalTitle;
      const descriptionChanged = description !== originalDescription;

      if (!titleChanged && !descriptionChanged) {
        navigation.goBack();
        return;
      }

      const updateObject: any = {
        title: title.trim(),
        description: description.trim(),
      };

      if (scope) {
        updateObject.updateScope = scope;
      }

      await updatePin({
        pinId: pinDetails.id,
        updateObject,
      });

      savedRef.current = true;
      navigation.goBack();
    } catch (error) {
      console.log("Error saving title and description:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    if (!title.trim() || !pinDetails?.id || !hasChanges) return;

    Keyboard.dismiss();

    if (isChildRecurringPin) {
      setShowRecurringModal(true);
    } else {
      await performUpdate();
    }
  };

  const handleRecurringModalConfirm = async (scope: UpdateScope) => {
    setShowRecurringModal(false);
    await performUpdate(scope);
  };

  const handleRecurringModalCancel = () => {
    setShowRecurringModal(false);
  };

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity
          onPress={handleSave}
          disabled={!title.trim() || isLoading || !hasChanges}
          style={styles.headerButton}
        >
          {isLoading ? (
            <Spinner noContainer size="small" color={colors.blue.medium} />
          ) : (
            <Text
              style={[
                dynamicStyles.headerButtonText,
                hasChanges && title.trim()
                  ? dynamicStyles.headerButtonTextActive
                  : dynamicStyles.headerButtonTextInactive,
              ]}
            >
              Save
            </Text>
          )}
        </TouchableOpacity>
      ),
    });
  }, [navigation, handleSave, title, isLoading, hasChanges]);

  useEffect(() => {
    const unsubscribe = navigation.addListener("beforeRemove", (e: any) => {
      if (!hasChanges || savedRef.current) return;

      e.preventDefault();
      discardAlert(() => navigation.dispatch(e.data.action));
    });

    return unsubscribe;
  }, [navigation, hasChanges]);

  return (
    <>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
        <ScrollView
          contentInsetAdjustmentBehavior="automatic"
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.sectionHeader}>
            <Text style={dynamicStyles.sectionTitle}>PIN TITLE</Text>
            <Text style={dynamicStyles.required}>Required</Text>
          </View>
          <View style={styles.formSection}>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="Enter pin title"
              style={dynamicStyles.titleInput}
              submitBehavior="blurAndSubmit"
              enterKeyHint="done"
            />
          </View>

          <View style={styles.sectionHeader}>
            <Text style={dynamicStyles.sectionTitle}>DESCRIPTION</Text>
            <Text style={dynamicStyles.optional}>Optional</Text>
          </View>
          <View style={styles.formSection}>
            <TextInput
              value={description}
              onChangeText={setDescription}
              placeholder="Add pin description (optional)"
              multiline
              textAlignVertical="top"
              style={dynamicStyles.descriptionInput}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {isChildRecurringPin && pinDetails?.dueDateTime && (
        <RecurringScopeModal
          visible={showRecurringModal}
          onCancel={handleRecurringModalCancel}
          onConfirm={handleRecurringModalConfirm}
          title="Edit Recurring Pin"
          subtitle="Choose which instances to edit"
          contextTitle="Editing title and description"
          contextDescription="Pin details text updates will be applied to the selected instances."
          options={getEditScopeOptions(
            formatInstanceDate(pinDetails.dueDateTime),
          )}
          infoText="Past instances will not be affected by your changes"
          confirmButtonText="Update"
        />
      )}
    </>
  );
};

const styles = StyleSheet.create({
  scrollContent: {
    padding: 20,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  formSection: {
    backgroundColor: "white",
    paddingHorizontal: 20,
    paddingVertical: 20,
    marginBottom: 24,
    borderRadius: 10,
  },
  headerButton: {
    paddingHorizontal: 4,
    paddingVertical: 8,
    justifyContent: "center",
    alignItems: "center",
  },
});

const createStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    sectionTitle: {
      fontSize: 12,
      fontWeight: "500",
      color: colors.gray.medium,
    },
    required: {
      marginRight: 12,
      fontSize: 12,
      color: colors.red.medium,
    },
    optional: {
      marginRight: 12,
      fontSize: 12,
      color: colors.gray.medium,
    },
    titleInput: {
      fontSize: 16,
      color: colors.gray.darkest,
    },
    descriptionInput: {
      fontSize: 16,
      lineHeight: 22,
      height: 220,
      textAlignVertical: "top",
      color: colors.gray.darkest,
    },
    headerButtonText: {
      fontSize: 16,
      fontWeight: "600",
      color: colors.gray.darkest,
    },
    headerButtonTextActive: {
      color: colors.blue.medium,
    },
    headerButtonTextInactive: {
      color: colors.gray.medium,
    },
  });

export default EditTitleAndDescriptionScreen;
