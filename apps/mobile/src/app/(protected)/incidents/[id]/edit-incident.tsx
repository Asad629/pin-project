import { useLocalSearchParams, useNavigation } from "expo-router";
import React, {
  useCallback,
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
import Spinner from "shared/components/ui/Spinner";
import { useIncidentDetails } from "src/hooks/incidents";
import { useThemeColors } from "src/hooks/useThemeColors";

const EditIncidentTitleAndDescriptionScreen = () => {
  const { id: incidentId } = useLocalSearchParams<{ id: string }>();
  const navigation = useNavigation();
  const { incident, updateIncident } = useIncidentDetails(incidentId);
  const colors = useThemeColors();
  const dynamicStyles = useMemo(() => createStyles(colors), [colors]);

  const [title, setTitle] = useState(incident?.title || "");
  const [description, setDescription] = useState(incident?.description || "");
  const [isLoading, setIsLoading] = useState(false);
  const savedRef = useRef(false);

  useEffect(() => {
    if (incident) {
      setTitle(incident.title || "");
      setDescription(incident.description || "");
    }
  }, [incident]);

  const hasChanges =
    title !== (incident?.title || "") ||
    description !== (incident?.description || "");

  const handleSave = useCallback(async () => {
    if (!title.trim() || !incidentId || !hasChanges) return;

    Keyboard.dismiss();
    setIsLoading(true);

    try {
      await updateIncident({
        incidentId,
        data: {
          title: title.trim(),
          description: description.trim(),
        },
      });

      savedRef.current = true;
      navigation.goBack();
    } catch (error) {
      console.log("Error saving incident title and description:", error);
    } finally {
      setIsLoading(false);
    }
  }, [title, description, incidentId, hasChanges, updateIncident, navigation]);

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
    <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.sectionHeader}>
          <Text style={dynamicStyles.sectionTitle}>INCIDENT TITLE</Text>
          <Text style={dynamicStyles.required}>Required</Text>
        </View>
        <View style={styles.formSection}>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="Enter incident title"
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
            placeholder="Add incident description (optional)"
            multiline
            textAlignVertical="top"
            style={dynamicStyles.descriptionInput}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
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

export default EditIncidentTitleAndDescriptionScreen;
