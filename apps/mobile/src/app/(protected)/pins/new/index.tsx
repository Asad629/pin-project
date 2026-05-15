import DateTimePicker from "@react-native-community/datetimepicker";
import dayjs from "dayjs";
import { useLocalSearchParams, useNavigation, useRouter } from "expo-router";
import { useSubmitOrUpdatePin } from "hooks/pins";
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import {
  KeyboardAwareScrollView,
  type KeyboardAwareScrollViewRef,
} from "react-native-keyboard-controller";
import { Divider } from "shared/components";
import { PinAttachments } from "shared/components/Images";
import {
  FloatingActionButton,
  PageSheetModal,
  ToggleField,
} from "shared/components/ui";
import { EquipmentCard } from "src/features/equipment/components";
import { InventoryCard } from "src/features/inventory/components";
import { useEquipment } from "src/hooks/equipment";
import { useInventory } from "src/hooks/inventory";
import { useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";
import {
  useAssignee,
  useChecklistItems,
  useDescription,
  useEquipmentId,
  useFollowers,
  useGroup,
  useInventoryId,
  useIsPrivate,
  useNewPinActions,
  usePinDueDateTime,
  usePinMedia,
  useTitle,
  useToggleVisibility,
} from "src/stores";
import { useUserProfile } from "src/stores/userProfileStore";

import { Feather } from "@expo/vector-icons";
import { HeaderLeft } from "shared/components/navigation/HeaderLeft";

import { Ionicons } from "@expo/vector-icons";
import AssigneeSection from "src/features/create-pin/components/AssigneeSection";
import ChecklistItem from "src/features/create-pin/components/ChecklistItem";
import { useChecklistManagement } from "src/features/create-pin/hooks/useChecklistManagement";
import { useFormValidation } from "src/features/create-pin/hooks/useFormValidation";
import { useHandlers } from "src/features/create-pin/hooks/useHandlers";
import useImageAnalysis from "src/features/create-pin/hooks/useImageAnalysis";
import { ProjectCard } from "src/features/project";
import { useProjectsList } from "src/hooks/projects";
import { useProjectId } from "src/stores/newPinStore";

export default function NewPin() {
  const router = useRouter();
  const navigation = useNavigation();
  const Colors = useThemeColors();
  const params = useLocalSearchParams<{
    equipmentId?: string;
    inventoryId?: string;
    projectId?: string;
  }>();
  const [isUploading, setIsUploading] = useState(false);
  const scrollViewRef = useRef<KeyboardAwareScrollViewRef>(null);
  const assignee = useAssignee();
  const {
    addMedia,
    removeMedia,
    setPrivateFlag,
    setTitle,
    setDescription,
    setAssignee,
    resetPinState,
    setChecklistItems,
    setRecurrence,
    setFollowers,
    setEquipmentId,
    setInventoryId,
    setPinDueDateTime,
    setToggleVisibility,
    setProjectId,
  } = useNewPinActions();
  const group = useGroup();
  const currentUser = useUserProfile();
  const equipmentId = useEquipmentId();
  const inventoryId = useInventoryId();
  const projectId = useProjectId();
  const { data: equipment } = useEquipment();
  const { data: inventory } = useInventory();
  const { projects } = useProjectsList({ status: "ACTIVE" });
  const { submitPin, isLoading: isSubmitting } = useSubmitOrUpdatePin(router);
  const {
    isAnalyzing,
    aiSuggested,
    analysisError,
    captureAndAnalyze,
    clearSuggestions,
    clearAnalysisError,
  } = useImageAnalysis();

  const titlePin = useTitle();
  const description = useDescription();
  const isPrivate = useIsPrivate();
  const media = usePinMedia();
  const checklistItems = useChecklistItems();

  const followers = useFollowers();
  const dueDateTime = usePinDueDateTime();
  const toggleVisibility = useToggleVisibility();

  const formattedDueDate = dueDateTime?.datetime
    ? dayjs(dueDateTime.datetime).format("MMM DD, YYYY [at] h:mm A")
    : "None";

  const [datePickerVisible, setDatePickerVisible] = useState(false);
  const [androidPickerStage, setAndroidPickerStage] = useState<
    "date" | "time" | null
  >(null);
  const [tempDateValue, setTempDateValue] = useState(new Date());
  const titleInputRef = useRef<TextInput>(null);
  const descriptionInputRef = useRef<TextInput>(null);
  const defaultFollowerAddedRef = useRef(false);

  useEffect(() => {
    if (datePickerVisible && dueDateTime?.datetime) {
      setTempDateValue(new Date(dueDateTime.datetime));
    } else if (datePickerVisible) {
      setTempDateValue(new Date());
    }
  }, [datePickerVisible, dueDateTime]);

  useEffect(() => {
    resetPinState();
    defaultFollowerAddedRef.current = false;
    if (params.equipmentId) {
      setEquipmentId(params.equipmentId);
      setToggleVisibility("equipment", true);
    }
    if (params.inventoryId) {
      setInventoryId(params.inventoryId);
      setToggleVisibility("inventory", true);
    }
    if (params.projectId) {
      setProjectId(params.projectId);
      setToggleVisibility("project", true);
    }
    mixpanel.track("Page Viewed", {
      page: "New Pin",
      equipmentId: params.equipmentId,
      inventoryId: params.inventoryId,
      projectId: params.projectId,
    });
  }, [
    resetPinState,
    params.equipmentId,
    params.inventoryId,
    params.projectId,
    setInventoryId,
    setEquipmentId,
    setProjectId,
    setToggleVisibility,
  ]);

  useEffect(() => {
    if (!currentUser || defaultFollowerAddedRef.current) return;

    defaultFollowerAddedRef.current = true;
    const hasCurrentUser = followers.some((f) => f.id === currentUser.id);
    if (!hasCurrentUser) {
      setFollowers([currentUser, ...followers]);
    }
  }, [currentUser, followers, setFollowers]);

  useEffect(() => {
    if (assignee?.user) {
      const followerIds = new Set(followers.map((f) => f.id));
      if (!followerIds.has(assignee.user.id)) {
        setFollowers([...followers, assignee.user]);
      }
    }
  }, [assignee, followers, setFollowers]);

  useEffect(() => {
    if (!aiSuggested) return;
    if (description) setToggleVisibility("description", true);
    if (checklistItems.length > 0) setToggleVisibility("checklist", true);
  }, [aiSuggested, description, checklistItems.length, setToggleVisibility]);

  const selectLocationHandler = async () => {
    if (hasEquipmentLocation && selectedEquipment?.location) {
      const coords = selectedEquipment.coordinates?.split(",");
      const locationParams = {
        coordinates: coords
          ? {
              latitude: parseFloat(coords[0]),
              longitude: parseFloat(coords[1]),
            }
          : null,
        levelId: selectedEquipment.levelId,
        mappedinLocationId: selectedEquipment.location.mappedinLocationId,
      };
      await submitPin(locationParams);
    } else if (hasInventoryLocation && selectedInventory?.location) {
      const coords = selectedInventory.coordinates?.split(",");
      const locationParams = {
        coordinates: coords
          ? {
              latitude: parseFloat(coords[0]),
              longitude: parseFloat(coords[1]),
            }
          : null,
        levelId: selectedInventory.levelId,
        mappedinLocationId: selectedInventory.location.mappedinLocationId,
      };
      await submitPin(locationParams);
    } else {
      router.push("/(protected)/pins/new/select-location");
    }
  };

  const handleDateChange = (_event: any, date?: Date) => {
    if (date) {
      setTempDateValue(date);
    }
  };

  const handleDateConfirm = () => {
    setPinDueDateTime({
      datetime: dayjs(tempDateValue).second(0).millisecond(0).toISOString(),
    });
    mixpanel.track("Pin Due Date Selected", { context: "new_pin" });
    setDatePickerVisible(false);
  };

  const handleDateCancel = () => {
    setDatePickerVisible(false);
  };

  const openDueDatePicker = () => {
    blurAllInputs();
    if (Platform.OS === "android") {
      setTempDateValue(
        dueDateTime?.datetime ? new Date(dueDateTime.datetime) : new Date(),
      );
      setAndroidPickerStage("date");
      return;
    }
    setDatePickerVisible(true);
  };

  useEffect(() => {
    setPrivateFlag(isPrivate);
  }, [isPrivate, setPrivateFlag]);

  const selectedEquipment = equipmentId
    ? equipment?.find((eq) => eq.id === equipmentId)
    : null;
  const hasEquipmentLocation =
    selectedEquipment?.locationId && selectedEquipment?.location;

  const selectedInventory = inventoryId
    ? inventory?.find((i) => i.id === inventoryId)
    : null;
  const selectedProject = projectId
    ? projects?.find((i) => i.id === projectId)
    : null;
  const hasInventoryLocation =
    selectedInventory?.locationId && selectedInventory?.location;

  const { addChecklistItem, removeChecklistItem, updateChecklistItem } =
    useChecklistManagement({
      checklistItems,
      setChecklistItems,
    });

  const { isFormDisabled } = useFormValidation({
    assignee,
    titlePin,
    isUploading,
    isSubmitting,
  });

  const blurAllInputs = () => {
    titleInputRef.current?.blur();
    descriptionInputRef.current?.blur();
  };

  const scrollToEnd = () => {
    scrollViewRef.current?.scrollToEnd({ animated: true });
  };

  const {
    handleNavigateToAssignee,
    handleNavigateToEquipment,
    handleNavigateToInventory,
    handleNavigateToProject,
    handleNavigateToFollowers,
    handleNavigateToGroup,
    handlePrivateToggle,
  } = useHandlers({
    blurAllInputs,
    scrollToEnd,
    setRecurrence,
    setPrivateFlag,
    setAssignee,
    currentUser,
    openDueDatePicker,
  });

  useLayoutEffect(() => {
    navigation.setOptions({
      headerLeft: () => <HeaderLeft close />,
      headerRight: () => (
        <TouchableOpacity onPress={captureAndAnalyze} disabled={isAnalyzing}>
          <Ionicons
            name="sparkles-sharp"
            size={22}
            color={isAnalyzing ? Colors.ui.border : Colors.purple.medium}
          />
        </TouchableOpacity>
      ),
    });
  }, [navigation, captureAndAnalyze, isAnalyzing, Colors]);

  const handleToggle = (
    field: keyof typeof toggleVisibility,
    value: boolean,
  ) => {
    setToggleVisibility(field, value);
    if (value) {
      setTimeout(() => scrollToEnd(), 100);
    }
  };

  return (
    <>
      <KeyboardAwareScrollView
        contentInsetAdjustmentBehavior="automatic"
        ref={scrollViewRef}
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        bottomOffset={150}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          {aiSuggested && !isAnalyzing && (
            <View
              style={[
                styles.aiSuggestedBanner,
                {
                  backgroundColor: Colors.purple.light,
                  borderColor: Colors.purple.border,
                },
              ]}
            >
              <Ionicons
                name="sparkles"
                size={14}
                color={Colors.purple.medium}
              />
              <Text
                style={[
                  styles.aiSuggestedText,
                  { color: Colors.purple.medium },
                ]}
              >
                AI suggested fields applied
              </Text>
              <TouchableOpacity onPress={clearSuggestions} hitSlop={8}>
                <Text
                  style={[
                    styles.aiClearButton,
                    { color: Colors.purple.medium },
                  ]}
                >
                  Clear
                </Text>
              </TouchableOpacity>
            </View>
          )}

          <View style={styles.titleContainer}>
            <View style={styles.titleRow}>
              {aiSuggested && titlePin ? (
                <Ionicons
                  name="sparkles"
                  size={14}
                  color={Colors.purple.medium}
                />
              ) : null}
              <TextInput
                ref={titleInputRef}
                style={[styles.titleInput, { flex: 1, color: Colors.ui.text }]}
                value={titlePin}
                onChangeText={setTitle}
                placeholder="Add a title..."
                placeholderTextColor={Colors.ui.textMuted}
                multiline={true}
                scrollEnabled={false}
                submitBehavior="blurAndSubmit"
                returnKeyType="done"
                autoFocus={true}
              />
            </View>
          </View>

          <View
            style={[
              styles.descriptionCard,
              { backgroundColor: Colors.ui.card },
            ]}
          >
            <View style={styles.descriptionHeader}>
              {aiSuggested && description ? (
                <Ionicons
                  name="sparkles"
                  size={14}
                  color={Colors.purple.medium}
                />
              ) : null}
              <Text
                style={[
                  styles.descriptionLabel,
                  { color: Colors.ui.textSecondary },
                ]}
              >
                Description
              </Text>
            </View>
            <TextInput
              ref={descriptionInputRef}
              style={[styles.descriptionInput, { color: Colors.ui.text }]}
              value={description}
              onChangeText={setDescription}
              placeholder="Add a description..."
              placeholderTextColor={Colors.ui.textMuted}
              multiline
              textAlignVertical="top"
            />
          </View>

          <AssigneeSection
            assignee={assignee}
            incident={false}
            onPress={handleNavigateToAssignee}
            aiSuggested={aiSuggested}
          />

          <View
            style={[styles.settingsGroup, { backgroundColor: Colors.ui.card }]}
          >
            <Pressable style={styles.row} onPress={handleNavigateToFollowers}>
              <View style={styles.infoRowContent}>
                <Text style={[styles.sectionTitle, { color: Colors.ui.text }]}>
                  Followers
                </Text>
                <View style={styles.infoContent}>
                  <Text
                    style={[styles.text, { color: Colors.ui.textSecondary }]}
                  >
                    {followers.length > 0
                      ? `${followers.length} selected`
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

          <Divider />

          <Text
            style={[styles.sectionHeader, { color: Colors.ui.textSecondary }]}
          >
            Additional Details
          </Text>

          <ToggleField
            label="Due Date"
            enabled={toggleVisibility.dueDate}
            onToggle={(v) => {
              handleToggle("dueDate", v);
              if (!v) setPinDueDateTime(null);
            }}
          >
            <View style={[styles.toggleContent]}>
              <Pressable style={styles.selectRow} onPress={openDueDatePicker}>
                <Text
                  style={
                    formattedDueDate !== "None"
                      ? [styles.value, { color: Colors.ui.textSecondary }]
                      : [styles.placeholder, { color: Colors.ui.textMuted }]
                  }
                >
                  {formattedDueDate}
                </Text>
                <Feather
                  name="chevron-right"
                  size={16}
                  color={Colors.ui.textSecondary}
                />
              </Pressable>
            </View>
          </ToggleField>

          <ToggleField
            label="Equipment"
            enabled={toggleVisibility.equipment}
            onToggle={(v) => {
              handleToggle("equipment", v);
              if (!v) setEquipmentId(null);
            }}
          >
            {selectedEquipment ? (
              <EquipmentCard
                equipment={selectedEquipment}
                onPress={handleNavigateToEquipment}
                onClear={() => setEquipmentId(null)}
              />
            ) : (
              <View style={[styles.toggleContent]}>
                <Pressable
                  style={styles.selectRow}
                  onPress={handleNavigateToEquipment}
                >
                  <Text
                    style={[styles.placeholder, { color: Colors.ui.textMuted }]}
                  >
                    Select equipment
                  </Text>
                  <Feather
                    name="chevron-right"
                    size={16}
                    color={Colors.ui.textSecondary}
                  />
                </Pressable>
              </View>
            )}
          </ToggleField>

          <ToggleField
            label="Inventory"
            enabled={toggleVisibility.inventory}
            onToggle={(v) => {
              handleToggle("inventory", v);
              if (!v) setInventoryId(null);
            }}
          >
            {selectedInventory ? (
              <InventoryCard
                item={selectedInventory}
                onPress={handleNavigateToInventory}
                onClear={() => setInventoryId(null)}
              />
            ) : (
              <View style={[styles.toggleContent]}>
                <Pressable
                  style={styles.selectRow}
                  onPress={handleNavigateToInventory}
                >
                  <Text
                    style={[styles.placeholder, { color: Colors.ui.textMuted }]}
                  >
                    Select inventory
                  </Text>
                  <Feather
                    name="chevron-right"
                    size={16}
                    color={Colors.ui.textSecondary}
                  />
                </Pressable>
              </View>
            )}
          </ToggleField>

          <ToggleField
            label="Project"
            enabled={toggleVisibility.project}
            onToggle={(v) => {
              handleToggle("project", v);
              if (!v) setProjectId(null);
            }}
          >
            {selectedProject ? (
              <ProjectCard
                item={selectedProject}
                onClear={() => setProjectId(null)}
              />
            ) : (
              <View style={[styles.toggleContent]}>
                <Pressable
                  style={styles.selectRow}
                  onPress={handleNavigateToProject}
                >
                  <Text
                    style={[styles.placeholder, { color: Colors.ui.textMuted }]}
                  >
                    Select project
                  </Text>
                  <Feather
                    name="chevron-right"
                    size={16}
                    color={Colors.ui.textSecondary}
                  />
                </Pressable>
              </View>
            )}
          </ToggleField>

          <ToggleField
            label="Checklist"
            enabled={toggleVisibility.checklist}
            onToggle={(v) => handleToggle("checklist", v)}
            icon={
              aiSuggested && checklistItems.length > 0 ? (
                <Ionicons
                  name="sparkles"
                  size={14}
                  color={Colors.purple.medium}
                />
              ) : undefined
            }
          >
            <View style={[styles.toggleContent]}>
              {checklistItems.map((item, index) => (
                <ChecklistItem
                  key={item.id}
                  value={item.text}
                  index={index}
                  placeholder={`Item ${index + 1}`}
                  onChangeText={(text) => updateChecklistItem(index, text)}
                  onRemove={() => removeChecklistItem(index)}
                />
              ))}
              <TouchableOpacity
                onPress={addChecklistItem}
                style={styles.checklistPlaceholder}
              >
                <Feather
                  name="plus"
                  size={16}
                  color={Colors.ui.textSecondary}
                />
                <Text
                  style={[
                    styles.checklistPlaceholderText,
                    { color: Colors.ui.textMuted },
                  ]}
                >
                  Add item...
                </Text>
              </TouchableOpacity>
            </View>
          </ToggleField>

          <ToggleField
            label="Group"
            enabled={toggleVisibility.group}
            onToggle={(v) => handleToggle("group", v)}
          >
            <View style={[styles.toggleContent]}>
              <Pressable
                style={styles.selectRow}
                onPress={handleNavigateToGroup}
              >
                <Text
                  style={
                    group
                      ? [styles.text, { color: Colors.ui.textSecondary }]
                      : [styles.placeholder, { color: Colors.ui.textMuted }]
                  }
                >
                  {group ? group.title : "None"}
                </Text>
                <Feather
                  name="chevron-right"
                  size={16}
                  color={Colors.ui.textSecondary}
                />
              </Pressable>
            </View>
          </ToggleField>

          <ToggleField
            label="Private"
            enabled={toggleVisibility.private}
            onToggle={(v) => {
              handleToggle("private", v);
              handlePrivateToggle(v);
            }}
          >
            <View style={[styles.toggleContent]}>
              <Text
                style={[styles.privateHint, { color: Colors.ui.textMuted }]}
              >
                Only you and the assignee can see this pin
              </Text>
            </View>
          </ToggleField>
        </View>
      </KeyboardAwareScrollView>

      <FloatingActionButton
        onPress={selectLocationHandler}
        disabled={isFormDisabled}
        isLoading={isSubmitting || isUploading}
        backgroundColor={Colors.blue.medium}
        icon={
          <Feather
            name={
              hasEquipmentLocation || hasInventoryLocation ? "check" : "map-pin"
            }
            size={18}
            color="white"
          />
        }
        label={
          hasEquipmentLocation || hasInventoryLocation
            ? "Create Pin"
            : "Select location"
        }
      />

      {Platform.OS === "android" && androidPickerStage === "date" ? (
        <DateTimePicker
          value={tempDateValue}
          mode="date"
          display="default"
          onChange={(event, date) => {
            if (event.type === "dismissed") {
              setAndroidPickerStage(null);
              return;
            }
            if (date && event.type === "set") {
              setTempDateValue(date);
              setAndroidPickerStage("time");
            }
          }}
          minimumDate={new Date()}
        />
      ) : null}

      {Platform.OS === "android" && androidPickerStage === "time" ? (
        <DateTimePicker
          value={tempDateValue}
          mode="time"
          display="default"
          minuteInterval={15}
          onChange={(event, date) => {
            if (event.type === "dismissed") {
              setAndroidPickerStage(null);
              return;
            }
            if (date && event.type === "set") {
              setAndroidPickerStage(null);
              setPinDueDateTime({
                datetime: dayjs(date).second(0).millisecond(0).toISOString(),
              });
              mixpanel.track("Pin Due Date Selected", { context: "new_pin" });
            }
          }}
        />
      ) : null}

      <PageSheetModal
        visible={datePickerVisible && Platform.OS !== "android"}
        onClose={handleDateCancel}
        onConfirm={handleDateConfirm}
        title="Due Date & Time"
      >
        <View style={styles.datePickerContent}>
          <Text
            style={[
              styles.datePickerSubtitle,
              { color: Colors.ui.textSecondary },
            ]}
          >
            Select a due date and time
          </Text>
          <View style={styles.datePickerContainer}>
            <DateTimePicker
              value={tempDateValue}
              mode="datetime"
              display="inline"
              minuteInterval={15}
              onChange={handleDateChange}
              minimumDate={new Date()}
            />
          </View>
          {dueDateTime?.datetime && (
            <TouchableOpacity
              style={[
                styles.removeDateButton,
                { borderTopColor: Colors.ui.border },
              ]}
              onPress={() => {
                setPinDueDateTime(null);
                mixpanel.track("Pin Due Date Removed", { context: "new_pin" });
                setDatePickerVisible(false);
              }}
            >
              <Text
                style={[
                  styles.removeDateButtonText,
                  { color: Colors.red.medium },
                ]}
              >
                Remove Due Date
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </PageSheetModal>

      {isAnalyzing && (
        <View style={styles.aiOverlay}>
          <View
            style={[styles.aiOverlayCard, { backgroundColor: Colors.ui.card }]}
          >
            <Ionicons
              name="sparkles-sharp"
              size={28}
              color={Colors.purple.medium}
            />
            <ActivityIndicator
              size="small"
              color={Colors.purple.medium}
              style={styles.aiOverlaySpinner}
            />
            <Text style={[styles.aiOverlayTitle, { color: Colors.ui.text }]}>
              Analyzing image...
            </Text>
          </View>
        </View>
      )}

      {analysisError && (
        <View style={styles.aiOverlay}>
          <View
            style={[
              styles.aiOverlayCard,
              styles.aiErrorCard,
              { backgroundColor: Colors.ui.card },
            ]}
          >
            <TouchableOpacity
              style={styles.aiErrorClose}
              onPress={clearAnalysisError}
            >
              <Ionicons
                name="close"
                size={24}
                color={Colors.ui.textSecondary}
              />
            </TouchableOpacity>
            <Ionicons name="alert-circle" size={28} color={Colors.red.medium} />
            <Text style={[styles.aiErrorTitle, { color: Colors.ui.text }]}>
              Analysis Failed
            </Text>
            <Text
              style={[
                styles.aiErrorMessage,
                { color: Colors.ui.textSecondary },
              ]}
            >
              {analysisError}
            </Text>
          </View>
        </View>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingVertical: Platform.OS === "ios" ? 20 : 0,
    paddingBottom: 100,
    flexGrow: 1,
  },
  content: {
    gap: 12,
  },
  titleContainer: {
    marginBottom: Platform.OS === "ios" ? 8 : -8,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  titleInput: {
    fontSize: 22,
    fontWeight: "600",
  },
  descriptionCard: {
    borderRadius: 10,
    padding: 16,
    gap: 6,
  },
  descriptionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  descriptionLabel: {
    fontSize: 13,
    fontWeight: "500",
  },
  descriptionInput: {
    fontSize: 16,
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
  toggleContent: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  selectRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  value: {
    fontSize: 14,
    fontWeight: "500",
  },
  placeholder: {
    fontSize: 14,
    fontWeight: "500",
  },
  checklistPlaceholder: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    gap: 8,
  },
  checklistPlaceholderText: {
    fontSize: 14,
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
  sectionTitle: {
    fontSize: 14,
    fontWeight: "500",
  },
  sectionHeader: {
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 0.5,
    textTransform: "uppercase",
    marginTop: 4,
  },
  privateHint: {
    fontSize: 13,
  },
  datePickerContent: {
    paddingHorizontal: 24,
    paddingTop: 16,
  },
  datePickerSubtitle: {
    fontSize: 15,
    textAlign: "center",
    marginBottom: 8,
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
  aiSuggestedBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 16,
    paddingHorizontal: 12,
  },
  aiSuggestedText: {
    flex: 1,
    fontSize: 13,
    fontWeight: "500",
  },
  aiClearButton: {
    fontSize: 13,
    fontWeight: "600",
  },
  aiOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0, 0, 0, 0.4)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 100,
  },
  aiOverlayCard: {
    borderRadius: 16,
    paddingVertical: 32,
    paddingHorizontal: 40,
    alignItems: "center",
    gap: 4,
  },
  aiOverlaySpinner: {
    marginTop: 12,
  },
  aiOverlayTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginTop: 4,
  },
  aiErrorCard: {
    maxWidth: 280,
    paddingHorizontal: 24,
  },
  aiErrorTitle: {
    fontSize: 17,
    fontWeight: "700",
    marginTop: 8,
  },
  aiErrorMessage: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: "center",
    marginTop: 4,
  },
  aiErrorClose: {
    position: "absolute",
    top: 10,
    right: 10,
    padding: 6,
  },
});
