import { Feather } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { usePinDetails } from "hooks";
import React, { useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import {
  KeyboardAwareScrollView,
  KeyboardToolbar,
} from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ConfirmationAlert } from "shared/components";
import { PinAttachments } from "shared/components/Images";
import { FloatingActionButton } from "shared/components/ui";
import Spinner from "shared/components/ui/Spinner";
import { getFullName } from "shared/utils/name";
import { toast } from "sonner-native";
import AssigneeIcon from "src/features/create-pin/components/AssigneeIcon";
import { EquipmentCard } from "src/features/equipment/components";
import { useEquipment } from "src/hooks/equipment";
import { useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";
import { createPin } from "src/services/pins";
import {
  useAssignee,
  useEquipmentId,
  useNewPinActions,
  usePinLocation,
  usePinMedia,
  useUserProfile,
} from "src/stores";
import { useLevels } from "src/stores/tenantStore";
import { formatLocationWithLevel } from "src/utils/levels";

export default function CreateFromChecklistScreen() {
  const router = useRouter();
  const Colors = useThemeColors();
  const levels = useLevels();
  const insets = useSafeAreaInsets();
  const { id: pinId, checklistItemId } = useLocalSearchParams<{
    id: string;
    checklistItemId: string;
  }>();
  const userProfile = useUserProfile();
  const {
    setAssignee: setStoreAssignee,
    resetPinState,
    addMedia,
    removeMedia,
    setEquipmentId,
    setLocation,
  } = useNewPinActions();
  const storeAssignee = useAssignee();
  const media = usePinMedia();
  const equipmentId = useEquipmentId();
  const storeLocation = usePinLocation();
  const { data: equipment } = useEquipment();

  const { pin: parentPin, isLoading } = usePinDetails(pinId);
  const checklistItem = parentPin?.checklistItems?.find(
    (item) => item.id === checklistItemId,
  );

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const titleInputRef = useRef<TextInput>(null);
  const descriptionInputRef = useRef<TextInput>(null);

  useEffect(() => {
    resetPinState();
  }, []);

  useEffect(() => {
    if (checklistItem) {
      setTitle(checklistItem.text);
    }
  }, [checklistItem]);

  useEffect(() => {
    if (parentPin && !storeAssignee) {
      if (parentPin.assignee) {
        setStoreAssignee({
          user: parentPin.assignee,
          assignedToDepartment: parentPin.department,
        });
      } else if (parentPin.department) {
        setStoreAssignee({
          department: parentPin.department,
          assignedToDepartment: parentPin.department,
        });
      }
    }
  }, [parentPin, storeAssignee, setStoreAssignee]);

  useEffect(() => {
    if (parentPin && parentPin.equipment) {
      setEquipmentId(parentPin.equipment.id);
    }
  }, [parentPin, setEquipmentId]);

  useEffect(() => {
    if (parentPin && parentPin.coordinates) {
      setLocation({
        coordinates: parentPin.coordinates,
        levelId: parentPin.levelId,
        mappedinLocationId: parentPin.location?.mappedinLocationId || null,
        locationName: parentPin.location?.name || null,
      });
    }
  }, [parentPin, setLocation]);

  useEffect(() => {
    mixpanel.track("Page Viewed", { page: "Create Pin from Checklist Item" });
  }, []);

  const handleSelectAssignee = () => {
    router.push(`/(protected)/pins/${pinId}/select-assignee` as any);
  };

  const handleSelectEquipment = () => {
    router.push(`/(protected)/pins/${pinId}/select-equipment-new` as any);
  };

  const handleSelectLocation = () => {
    router.push({
      pathname: `/(protected)/pins/${pinId}/select-location-new` as any,
      params: { mode: "select-and-back" },
    });
  };

  const selectedEquipment = equipmentId
    ? equipment?.find((eq) => eq.id === equipmentId)
    : null;

  const currentLocation = storeLocation || {
    coordinates: parentPin?.coordinates,
    levelId: parentPin?.levelId,
    mappedinLocationId: parentPin?.location?.mappedinLocationId || null,
  };

  const locationName = storeLocation?.locationName || parentPin?.location?.name;
  const locationLevelId = storeLocation?.levelId || parentPin?.levelId;
  const locationDisplayText = locationName
    ? formatLocationWithLevel(locationName, locationLevelId, levels)
    : undefined;

  const handleCreatePin = () => {
    if (!title.trim()) {
      toast.warning("Please enter a pin title");
      return;
    }

    if (!storeAssignee) {
      toast.warning("Please select an assignee");
      return;
    }

    if (!parentPin) return;

    const locationLabel = locationDisplayText || "No location selected";

    ConfirmationAlert.show({
      title: "Confirm Pin Creation",
      message: `Title: ${title.trim()}\nLocation: ${locationLabel}`,
      confirmText: "Create Pin",
      onConfirm: () => submitPin(),
      onCancel: () => {},
    });
  };

  const submitPin = async () => {
    if (!parentPin) return;

    setIsCreating(true);

    try {
      const createData = {
        title: title.trim(),
        description: description.trim() || undefined,
        assigneeId: storeAssignee?.user?.id || null,
        departmentId: storeAssignee!.assignedToDepartment.id,
        coordinates: currentLocation.coordinates || parentPin.coordinates,
        mappedinLocationId:
          currentLocation.mappedinLocationId ||
          parentPin.location?.mappedinLocationId,
        levelId: currentLocation.levelId || parentPin.levelId,
        equipmentId: equipmentId || null,
        reportedById: userProfile.id,
        urgent: false,
        isPrivate: false,
        reminder: null,
        dueDateTime: null,
        mediaIds: media.map((m) => m.id),
        followerIds: [],
      };

      const response = await createPin(createData);

      mixpanel.track("Pin Created from Checklist Item", {
        parentPinId: parentPin.id,
        checklistItemId: checklistItem?.id,
        hasDescription: !!description.trim(),
        pinId: response.data?.id,
      });

      toast.success("Pin created successfully", {
        action: {
          label: "View",
          onClick: () => router.push(`/(protected)/pins/${response.data?.id}`),
        },
      });

      resetPinState();
      router.back();
    } catch (error) {
      console.error("Error creating pin from checklist item:", error);
      toast.error("Failed to create pin. Please try again.");
    } finally {
      setIsCreating(false);
    }
  };

  if (isLoading) {
    return (
      <View
        style={[styles.loadingContainer, { backgroundColor: Colors.ui.card }]}
      >
        <Spinner />
      </View>
    );
  }

  if (!parentPin || !checklistItem) {
    return (
      <View
        style={[styles.errorContainer, { backgroundColor: Colors.ui.card }]}
      >
        <Text style={[styles.errorText, { color: Colors.ui.textSecondary }]}>
          Unable to load checklist item
        </Text>
      </View>
    );
  }

  return (
    <>
      <KeyboardAwareScrollView
        contentInsetAdjustmentBehavior="automatic"
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        bottomOffset={150}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={[
            styles.contextSection,
            { backgroundColor: Colors.ui.background },
          ]}
        >
          <View
            style={[
              styles.contextCard,
              {
                backgroundColor: Colors.ui.card,
                borderColor: Colors.ui.border,
              },
            ]}
          >
            <View style={styles.parentPinSection}>
              <View
                style={[
                  styles.iconCircle,
                  { backgroundColor: Colors.blue.lightest },
                ]}
              >
                <Feather name="link-2" size={16} color={Colors.blue.medium} />
              </View>
              <View style={styles.contextTextContainer}>
                <Text
                  style={[
                    styles.contextLabel,
                    { color: Colors.ui.textSecondary },
                  ]}
                >
                  Creating from
                </Text>
                <Text style={[styles.contextValue, { color: Colors.ui.text }]}>
                  {parentPin.title}
                </Text>
              </View>
            </View>

            <View
              style={[
                styles.dividerLine,
                { backgroundColor: Colors.ui.border },
              ]}
            />

            <View style={styles.parentPinSection}>
              <View
                style={[
                  styles.iconSquare,
                  { backgroundColor: Colors.ui.background },
                ]}
              >
                <Feather
                  name="check-square"
                  size={16}
                  color={Colors.ui.textSecondary}
                />
              </View>
              <View style={styles.checklistTextContainer}>
                <Text
                  style={[
                    styles.checklistItemLabel,
                    { color: Colors.ui.textSecondary },
                  ]}
                >
                  Checklist item
                </Text>
                <Text
                  style={[
                    styles.checklistItemText,
                    { color: Colors.ui.textSecondary },
                  ]}
                >
                  {checklistItem.text}
                </Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.content}>
          <View style={[styles.formCard, { backgroundColor: Colors.ui.card }]}>
            <View style={styles.cardHeader}>
              <Text
                style={[styles.cardLabel, { color: Colors.ui.textSecondary }]}
              >
                Pin Title*
              </Text>
            </View>
            <TextInput
              ref={titleInputRef}
              style={[styles.titleInput, { color: Colors.ui.text }]}
              value={title}
              onChangeText={setTitle}
              placeholder="Enter pin title"
              placeholderTextColor={Colors.ui.textMuted}
              multiline={true}
              scrollEnabled={false}
              submitBehavior="blurAndSubmit"
              returnKeyType="done"
            />
          </View>

          <View style={[styles.formCard, { backgroundColor: Colors.ui.card }]}>
            <View style={styles.cardHeader}>
              <Text
                style={[styles.cardLabel, { color: Colors.ui.textSecondary }]}
              >
                Description
              </Text>
            </View>
            <TextInput
              ref={descriptionInputRef}
              style={[styles.descriptionInput, { color: Colors.ui.text }]}
              value={description}
              onChangeText={setDescription}
              placeholder="Add pin description (optional)"
              placeholderTextColor={Colors.ui.textMuted}
              multiline={true}
              textAlignVertical="top"
            />
          </View>

          <PinAttachments
            media={media}
            onUploadComplete={(newMedia) => {
              addMedia(newMedia);
            }}
            onUploadingChange={setIsUploading}
            onRemove={(removedMedia) => {
              removeMedia(removedMedia);
            }}
            skipConfirmation
            showDocumentOption
          />

          <View
            style={[styles.settingsGroup, { backgroundColor: Colors.ui.card }]}
          >
            <Pressable style={styles.row} onPress={handleSelectAssignee}>
              <View style={styles.infoRowContent}>
                <Text
                  style={[
                    styles.locationLabelText,
                    { color: Colors.ui.textSecondary },
                  ]}
                >
                  Assignee*
                </Text>
                <View style={styles.infoContent}>
                  <AssigneeIcon assignee={storeAssignee} />
                  <Text
                    style={
                      storeAssignee
                        ? [styles.text, { color: Colors.ui.textSecondary }]
                        : [styles.placeholder, { color: Colors.ui.textMuted }]
                    }
                  >
                    {storeAssignee
                      ? storeAssignee.user
                        ? getFullName(storeAssignee.user)
                        : storeAssignee.department?.name
                      : "Select assignee"}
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

          {!selectedEquipment && (
            <View
              style={[
                styles.settingsGroup,
                { backgroundColor: Colors.ui.card },
              ]}
            >
              <Pressable style={styles.row} onPress={handleSelectEquipment}>
                <View style={styles.infoRowContent}>
                  <Text
                    style={[
                      styles.locationLabelText,
                      { color: Colors.ui.textSecondary },
                    ]}
                  >
                    Equipment
                  </Text>
                  <View style={styles.infoContent}>
                    <Text
                      style={[
                        styles.placeholder,
                        { color: Colors.ui.textMuted },
                      ]}
                    >
                      Select equipment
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
          )}

          {selectedEquipment && (
            <EquipmentCard
              equipment={selectedEquipment}
              onPress={handleSelectEquipment}
              onClear={() => setEquipmentId(null)}
            />
          )}

          <Pressable
            style={[
              styles.locationContainer,
              { backgroundColor: Colors.ui.card },
            ]}
            onPress={handleSelectLocation}
          >
            <View style={styles.locationContentWrapper}>
              <Text
                style={[
                  styles.locationLabelText,
                  { color: Colors.ui.textSecondary },
                ]}
              >
                Location
              </Text>
              <Text
                style={
                  locationDisplayText
                    ? [styles.locationText, { color: Colors.ui.text }]
                    : [styles.placeholder, { color: Colors.ui.textMuted }]
                }
              >
                {locationDisplayText || "Select location"}
              </Text>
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
        onPress={handleCreatePin}
        disabled={isCreating || !title.trim() || !storeAssignee || isUploading}
        isLoading={isCreating}
        backgroundColor={Colors.blue.medium}
        icon={<Feather name="plus" size={18} color="white" />}
        label="Create Pin"
      />

      <KeyboardToolbar insets={{ left: insets.left, right: insets.right }} />
    </>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  errorText: {
    fontSize: 16,
    textAlign: "center",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 60,
  },
  contextSection: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  contextCard: {
    borderRadius: 12,
    borderWidth: 1,
    overflow: "hidden",
  },
  parentPinSection: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    gap: 12,
  },
  iconCircle: {
    width: 30,
    height: 30,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  iconSquare: {
    width: 30,
    height: 30,
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  contextTextContainer: {
    flex: 1,
    gap: 4,
  },
  contextLabel: {
    fontSize: 11,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  contextValue: {
    fontSize: 17,
    fontWeight: "600",
    lineHeight: 22,
  },
  dividerLine: {
    height: 1,
    marginHorizontal: 16,
  },
  checklistTextContainer: {
    flex: 1,
    gap: 4,
  },
  checklistItemLabel: {
    fontSize: 11,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  checklistItemText: {
    fontSize: 15,
    lineHeight: 21,
  },
  content: {
    paddingVertical: 20,
    paddingHorizontal: 20,
    gap: 20,
  },
  formCard: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderRadius: 10,
  },
  cardHeader: {
    marginBottom: 8,
  },
  cardLabel: {
    fontSize: 14,
    fontWeight: "400",
  },
  titleInput: {
    fontSize: 16,
    paddingTop: 4,
  },
  descriptionInput: {
    fontSize: 16,
    lineHeight: 22,
    height: 120,
    textAlignVertical: "top",
    paddingTop: 4,
  },
  settingsGroup: {
    borderRadius: 10,
    paddingHorizontal: 16,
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
  text: {
    fontSize: 14,
    fontWeight: "500",
  },
  placeholder: {
    fontSize: 14,
    fontWeight: "500",
  },
  locationContainer: {
    borderRadius: 10,
    paddingVertical: 16,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 30,
  },
  locationContentWrapper: {
    flex: 1,
    gap: 12,
  },
  locationLabelText: {
    fontSize: 14,
  },
  locationText: {
    fontSize: 14,
    fontWeight: "500",
  },
});
