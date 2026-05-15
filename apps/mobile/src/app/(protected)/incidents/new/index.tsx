import { Feather } from "@expo/vector-icons";
import type { IncidentType } from "@pin/contracts/incidents";
import { useNavigation, useRouter } from "expo-router";
import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useState,
} from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { PinAttachments } from "shared/components/Images";
import { HeaderLeft } from "shared/components/navigation/HeaderLeft";
import { FloatingActionButton } from "shared/components/ui";
import { getFullName } from "shared/utils/name";
import IncidentSubcategorySelector from "src/features/create-incident/components/IncidentSubcategorySelector";
import IncidentTypeSelector from "src/features/create-incident/components/IncidentTypeSelector";
import { useUsersData } from "src/hooks/users";
import { useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";
import {
  useNewIncidentActions,
  useNewIncidentAssigneeId,
  useNewIncidentState,
} from "src/stores/newIncidentStore";
import { useUserProfile } from "src/stores/userProfileStore";

export default function NewIncident() {
  const router = useRouter();
  const navigation = useNavigation();
  const Colors = useThemeColors();
  const userProfile = useUserProfile();
  const state = useNewIncidentState();
  const actions = useNewIncidentActions();
  const assigneeId = useNewIncidentAssigneeId();
  const { findUserById } = useUsersData();
  const assigneeUser = assigneeId ? findUserById(assigneeId) : null;
  const [isUploading, setIsUploading] = useState(false);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerLeft: () => <HeaderLeft close />,
    });
  }, [navigation]);

  useEffect(() => {
    if (userProfile) {
      actions.setFollowers([userProfile]);
    }
    mixpanel.track("Page Viewed", { page: "New Incident" });
    return () => {
      actions.reset();
    };
  }, []);

  const handleTypeSelect = (type: IncidentType) => {
    actions.setIncidentType(type);
    actions.setIncidentSubcategory(null);
  };

  const handleSubcategorySelect = (subcategory: string) => {
    actions.setIncidentSubcategory(subcategory);
  };

  const handleNavigateToFollowers = useCallback(() => {
    router.push("/incidents/new/followers");
  }, [router]);

  const handleNavigateToAssignee = useCallback(() => {
    router.push("/incidents/new/select-assignee");
  }, [router]);

  const canSubmit =
    state.title.trim().length > 0 &&
    state.incidentType !== null &&
    state.incidentSubcategory !== null &&
    !isUploading;

  const handleSelectLocation = () => {
    if (!canSubmit) return;
    router.push("/incidents/new/select-location");
  };

  return (
    <View style={[styles.container, { backgroundColor: Colors.ui.background }]}>
      <KeyboardAwareScrollView
        keyboardDismissMode="on-drag"
        contentInsetAdjustmentBehavior="automatic"
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.formSection}>
          <Text style={[styles.label, { color: Colors.ui.text }]}>Title *</Text>
          <TextInput
            style={[
              styles.titleInput,
              {
                backgroundColor: Colors.ui.card,
                color: Colors.ui.text,
                borderColor: Colors.ui.border,
              },
            ]}
            placeholder="What happened?"
            placeholderTextColor={Colors.ui.textMuted}
            value={state.title}
            onChangeText={actions.setTitle}
            maxLength={200}
          />
        </View>

        <View style={styles.formSection}>
          <Text style={[styles.label, { color: Colors.ui.text }]}>
            Description
          </Text>
          <TextInput
            style={[
              styles.descriptionInput,
              {
                backgroundColor: Colors.ui.card,
                color: Colors.ui.text,
                borderColor: Colors.ui.border,
              },
            ]}
            placeholder="Provide additional details..."
            placeholderTextColor={Colors.ui.textMuted}
            value={state.description}
            onChangeText={actions.setDescription}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        <IncidentTypeSelector
          selectedType={state.incidentType}
          onSelect={handleTypeSelect}
        />

        {state.incidentType && (
          <IncidentSubcategorySelector
            incidentType={state.incidentType}
            selectedSubcategory={state.incidentSubcategory}
            onSelect={handleSubcategorySelect}
          />
        )}

        <View style={styles.formSection} />

        <PinAttachments
          media={state.media}
          onUploadComplete={(newMedia) => {
            actions.addMedia(newMedia);
          }}
          onUploadingChange={setIsUploading}
          onRemove={(removedMedia) => {
            actions.removeMedia(removedMedia);
          }}
          skipConfirmation
          showDocumentOption
        />

        <View
          style={[styles.settingsGroup, { backgroundColor: Colors.ui.card }]}
        >
          <Pressable style={styles.row} onPress={handleNavigateToAssignee}>
            <View style={styles.infoRowContent}>
              <Text style={[styles.sectionTitle, { color: Colors.ui.text }]}>
                Assignee
              </Text>
              <View style={styles.infoContent}>
                <Text style={[styles.text, { color: Colors.ui.textSecondary }]}>
                  {assigneeUser ? getFullName(assigneeUser) : "None selected"}
                </Text>
              </View>
            </View>
            <Feather
              name="chevron-right"
              size={16}
              color={Colors.ui.textSecondary}
            />
          </Pressable>

          <View
            style={[styles.divider, { backgroundColor: Colors.ui.border }]}
          />

          <Pressable style={styles.row} onPress={handleNavigateToFollowers}>
            <View style={styles.infoRowContent}>
              <Text style={[styles.sectionTitle, { color: Colors.ui.text }]}>
                Followers
              </Text>
              <View style={styles.infoContent}>
                <Text style={[styles.text, { color: Colors.ui.textSecondary }]}>
                  {state.followers.length > 0
                    ? `${state.followers.length} selected`
                    : "None selected"}
                </Text>
              </View>
            </View>
            <Feather
              name="chevron-right"
              size={16}
              color={Colors.ui.textSecondary}
            />
          </Pressable>
        </View>
      </KeyboardAwareScrollView>

      <FloatingActionButton
        label="Select location"
        onPress={handleSelectLocation}
        disabled={!canSubmit}
        icon={<Feather name="map-pin" size={18} color="white" />}
        backgroundColor={Colors.red.medium}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 100,
  },
  formSection: {
    marginTop: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: "500",
    marginBottom: 8,
  },
  titleInput: {
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
    borderWidth: 1,
  },
  descriptionInput: {
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
    borderWidth: 1,
    minHeight: 100,
  },
  settingsGroup: {
    borderRadius: 10,
    paddingHorizontal: 16,
    marginTop: 16,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 16,
  },
  infoRowContent: {
    flex: 1,
    gap: 12,
  },
  infoContent: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "500",
  },
  text: {
    fontSize: 14,
    fontWeight: "500",
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginLeft: 16,
  },
});
