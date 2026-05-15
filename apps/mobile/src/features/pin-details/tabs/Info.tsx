import type { Media, Project } from "@pin/contracts/entities";
import { useRouter } from "expo-router";
import { usePinDetails } from "hooks";
import React, { useCallback, useState } from "react";
import {
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { ConfirmationAlert, SecondaryButton, Spinner } from "shared/components";
import { PinAttachments } from "shared/components/Images";
import { FloatingActionButton, PageSheetModal } from "shared/components/ui";
import { PIN_STATUS, STATUS_OPTIONS_MAP } from "src/constants";
import { EquipmentCard } from "src/features/equipment/components";
import { ProjectCard } from "src/features/project";
import { useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";
import { useUserProfile } from "src/stores";

import DateTimePicker from "@react-native-community/datetimepicker";
import dayjs from "dayjs";
import SingleLocationMapView from "shared/components/map/SingleLocationMapView";
import { toast } from "sonner-native";
import LocationSection from "src/shared/components/LocationSection";
import { useLevels } from "src/stores/tenantStore";
import { formatLocationWithLevel } from "src/utils/levels";

import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";

import { FollowersSection } from "shared/components";
import { InventoryCard } from "src/features/inventory";
import {
  ChecklistSection,
  CompletionNotes,
  Details,
  FormSection,
  PinAssignmentRow,
  PinHeader,
  PinStatusButton,
  StatusMenu,
} from "../components";

interface InfoPinScreenProps {
  pinId: string;
  isUpdating?: boolean;
  isDeletingPin?: boolean;
}

const InfoPinScreen = ({
  pinId,
  isUpdating = false,
  isDeletingPin = false,
}: InfoPinScreenProps) => {
  const Colors = useThemeColors();
  const currentPinId = pinId;
  const router = useRouter();
  const levels = useLevels();
  const userProfile = useUserProfile();
  const {
    pin: pinDetails,
    refetch,
    updatePin,
    changeStatus,
    reassign,
    updateMedia,
    isUpdatingPin,
    isLoading,
  } = usePinDetails(currentPinId);

  const [tempDueDate, setTempDueDate] = useState(new Date());
  const [isDueDatePickerOpen, setIsDueDatePickerOpen] = useState(false);
  const [androidPickerStage, setAndroidPickerStage] = useState<
    "date" | "time" | null
  >(null);
  const handleOpenDueDatePicker = useCallback(() => {
    const initial = pinDetails?.dueDateTime
      ? new Date(pinDetails.dueDateTime)
      : new Date();
    setTempDueDate(initial);
    if (Platform.OS === "android") {
      setAndroidPickerStage("date");
      return;
    }
    setIsDueDatePickerOpen(true);
  }, [pinDetails?.dueDateTime]);

  const commitDueDate = useCallback(
    (date: Date) => {
      const newDate = dayjs(date).second(0).millisecond(0).toISOString();
      const currentDate = pinDetails?.dueDateTime ?? null;
      if (newDate === currentDate) return;

      updatePin({
        pinId: currentPinId,
        updateObject: { dueDateTime: newDate },
      }).catch(() => {
        toast.error("Failed to update due date");
      });
      mixpanel.track("Due Date Selected", { context: "pin_details" });
    },
    [pinDetails?.dueDateTime, updatePin, currentPinId],
  );

  const handleRecurringBadgePress = useCallback(() => {
    mixpanel.track("Recurring Pin Action", {
      action: "Open Recurring Pin Modal",
    });
    router.push(`/(protected)/pins/${currentPinId}/recurring-options`);
  }, [currentPinId, router]);

  const handleGroupBadgePress = useCallback(() => {
    if (pinDetails?.pinGroup?.id) {
      mixpanel.track("Group Badge Pressed", {
        groupId: pinDetails.pinGroup.id,
      });
      router.push(`/(protected)/groups/${pinDetails.pinGroup.id}`);
    }
  }, [pinDetails?.pinGroup?.id, router]);

  const handleUpdateTags = useCallback(async (tags: string[]) => {
    await updatePin({
      pinId: currentPinId,
      updateObject: {
        tags: tags.join(","),
      },
    });
  }, []);

  const handleMediaUploadComplete = useCallback(
    (newMedia: Media[]) => {
      const newMediaIds = newMedia.map((m) => m.id);

      updateMedia({
        operation: "add",
        mediaIds: newMediaIds,
      });
    },
    [currentPinId, updateMedia],
  );

  const handleRemoveMedia = useCallback(
    (removedMedia: Media) => {
      if (removedMedia?.id) {
        updateMedia({
          operation: "remove",
          mediaIds: [removedMedia.id],
        });
      }
    },
    [currentPinId, updateMedia],
  );

  const [isLoadingStatus, setIsLoadingStatus] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const selectedStatus = !pinDetails?.completion
    ? STATUS_OPTIONS_MAP[pinDetails?.status]
    : STATUS_OPTIONS_MAP.COMPLETE;

  const isPinResolved = pinDetails?.completion;

  const onRefresh = async () => {
    try {
      setRefreshing(true);
      await refetch();
    } finally {
      setRefreshing(false);
    }
  };

  const completeHandler = async () => {
    if (!isPinResolved) {
      router.push(`/pins/${pinId}/mark-complete`);
      return;
    }

    ConfirmationAlert.show({
      title: "Re-open Pin",
      message:
        "Are you sure you want to re-open this pin? All followers will be notified.",
      confirmText: "Re-open",
      cancelText: "Cancel",
      onConfirm: reOpenPin,
      onCancel: () => {},
    });
  };

  const reOpenPin = async () => {
    try {
      await changeStatus({
        pinId: currentPinId,
        status: PIN_STATUS.TODO,
      });
    } catch (error) {
      console.log(error, "error in completeHandler");
    }
  };

  const updateStatus = async (status: string) => {
    setIsLoadingStatus(true);

    mixpanel.track("Pin Status Changed", {
      pinId: currentPinId,
      previousStatus: pinDetails?.status,
      newStatus: status,
    });

    try {
      await changeStatus({
        pinId: currentPinId,
        status,
      });
    } catch (error) {
      console.log(error, "error in onSaveEdit");
    } finally {
      setIsLoadingStatus(false);
    }
  };

  const getFilteredStatusOptions = () => {
    const isRecurringChild = !!pinDetails?.recurrenceId;

    if (isRecurringChild) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { COMPLETE, CANCELLED, ...otherOptions } = STATUS_OPTIONS_MAP;
      return otherOptions;
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { COMPLETE, ...otherOptions } = STATUS_OPTIONS_MAP;
    return otherOptions;
  };

  if (isLoading && !pinDetails) {
    return <Spinner />;
  }

  if (!pinDetails && !isLoading) {
    return null;
  }

  if (!pinDetails) {
    return null;
  }

  return (
    <View
      style={[
        styles.screenContainer,
        { backgroundColor: Colors.ui.background },
      ]}
    >
      {pinDetails?.convertedToIncident && (
        <TouchableOpacity
          style={[
            styles.conversionBanner,
            {
              backgroundColor: Colors.iconBg.red,
              borderColor: Colors.red.medium,
            },
          ]}
          onPress={() =>
            router.push(
              `/(protected)/incidents/${pinDetails.convertedToIncident!.id}`,
            )
          }
        >
          <MaterialCommunityIcons
            name="shield-half-full"
            size={18}
            color={Colors.red.medium}
          />
          <Text
            style={[styles.conversionBannerText, { color: Colors.red.medium }]}
          >
            This pin was converted to incident{" "}
            {pinDetails.convertedToIncident.caseId}
          </Text>
          <Feather name="chevron-right" size={16} color={Colors.red.medium} />
        </TouchableOpacity>
      )}
      <ScrollView
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            progressViewOffset={15}
          />
        }
        style={{ backgroundColor: Colors.ui.background }}
        contentContainerStyle={[
          styles.container,
          { backgroundColor: Colors.ui.background },
        ]}
        contentInsetAdjustmentBehavior="automatic"
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
      >
        <PinHeader
          pinDetails={pinDetails}
          aiAssisted={pinDetails?.aiAssisted}
          onRecurringBadgePress={
            pinDetails?.recurrence ? handleRecurringBadgePress : undefined
          }
          onGroupBadgePress={
            pinDetails?.pinGroup ? handleGroupBadgePress : undefined
          }
          statusControl={
            <StatusMenu
              isLoading={isLoadingStatus}
              currentStatus={pinDetails?.status}
              statusOptions={getFilteredStatusOptions()}
              onUpdateStatus={updateStatus}
              disabled={!!pinDetails?.completion}
              trigger={
                <PinStatusButton
                  selectedStatus={selectedStatus}
                  disabled={!!pinDetails?.completion}
                  isLoading={isLoadingStatus}
                />
              }
            />
          }
        />

        <CompletionNotes pinCompletion={pinDetails?.completion} />

        <PinAssignmentRow
          pinDetails={pinDetails}
          pinId={currentPinId}
          onClaim={() => {
            if (!userProfile?.departments?.[0]?.id) return;
            reassign({
              pinId: currentPinId,
              assigneeId: userProfile.id,
              departmentId: userProfile.departments[0].id,
            });
          }}
        />

        <LocationSection
          locationName={formatLocationWithLevel(
            pinDetails.location?.name || "",
            pinDetails.levelId,
            levels,
          )}
          hasCoordinates={!!pinDetails?.coordinates && !!pinDetails?.levelId}
          hasLinkedLocation={!!pinDetails?.location?.id}
          onViewMap={() => {
            if (pinDetails?.coordinates) {
              router.push(`/pins/${currentPinId}/see-location`);
            }
          }}
          onViewLocationDetail={() => {
            if (pinDetails?.location?.id) {
              router.push(`/locations/${pinDetails.location.id}`);
            }
          }}
          mapPreview={
            pinDetails?.coordinates && pinDetails?.levelId ? (
              <SingleLocationMapView
                floorId={pinDetails.levelId}
                coordinates={{
                  x: Number(pinDetails.coordinates.split(",")[0]),
                  y: Number(pinDetails.coordinates.split(",")[1]),
                }}
                marker={{
                  type: "pin",
                  department: pinDetails.department,
                  showLabel: false,
                }}
                locationName={pinDetails.location?.name || ""}
              />
            ) : undefined
          }
        />

        {pinDetails?.projects && pinDetails.projects.some((p) => p.id) ? (
          <View style={styles.partOfProjectSection}>
            <Text
              style={[
                styles.partOfProjectLabel,
                { color: Colors.ui.textSecondary },
              ]}
            >
              Part of Project
            </Text>
            {pinDetails.projects.map((project) =>
              project.id ? (
                <ProjectCard
                  key={project.id}
                  item={project as Project}
                  onPress={() =>
                    router.push(`/(protected)/projects/${project.id}`)
                  }
                />
              ) : null,
            )}
            <Text
              style={[
                styles.partOfProjectCaption,
                { color: Colors.ui.textMuted },
              ]}
            >
              Due date and description above reflect the project, not this pin.
            </Text>
          </View>
        ) : null}

        <ChecklistSection
          pinId={currentPinId}
          checklistItems={pinDetails?.checklistItems || []}
          readonly={!!pinDetails?.completion}
        />

        <FormSection
          pinId={currentPinId}
          formFields={pinDetails?.formFields || []}
          readonly={!!pinDetails?.completion}
          isRecurringPin={!!pinDetails?.recurrenceId}
          isParentPin={false}
          dueDateTime={pinDetails?.dueDateTime}
          recurrenceId={pinDetails?.recurrenceId}
        />

        {pinDetails?.equipment && (
          <EquipmentCard
            equipment={pinDetails.equipment}
            onPress={() => {
              router.push(`/(protected)/equipment/${pinDetails.equipment!.id}`);
            }}
            sectionTitle="Equipment"
          />
        )}

        {pinDetails?.inventory && (
          <InventoryCard
            item={pinDetails.inventory}
            onPress={() => {
              router.push(`/(protected)/inventory/${pinDetails.inventory!.id}`);
            }}
            sectionTitle="Inventory"
          />
        )}

        <PinAttachments
          media={pinDetails?.media || []}
          onUploadComplete={handleMediaUploadComplete}
          onRemove={handleRemoveMedia}
          readonly={!!pinDetails?.completion}
          showDocumentOption
        />

        <Details
          pinDetails={pinDetails}
          onOpenDueDatePicker={handleOpenDueDatePicker}
          handleUpdateTags={handleUpdateTags}
        />

        <FollowersSection
          followerData={pinDetails?.followers || []}
          editHref={`/pins/${currentPinId}/followers`}
        />
      </ScrollView>

      <FloatingActionButton
        onPress={completeHandler}
        disabled={isUpdatingPin || isUpdating || isDeletingPin}
        isLoading={isUpdatingPin || isUpdating || isDeletingPin}
        backgroundColor={
          isPinResolved ? Colors.ui.separator : Colors.green.markComplete
        }
        textColor={isPinResolved ? Colors.blue.medium : "#FFFFFF"}
        spinnerColor={isPinResolved ? Colors.blue.medium : "#FFFFFF"}
        icon={
          <Feather
            name={isPinResolved ? "repeat" : "check-circle"}
            size={18}
            color={isPinResolved ? Colors.blue.medium : "#FFFFFF"}
          />
        }
        label={
          isDeletingPin
            ? "Deleting..."
            : isPinResolved
              ? "Re-open"
              : "Mark Complete"
        }
      />

      {Platform.OS === "android" && androidPickerStage === "date" && (
        <DateTimePicker
          value={tempDueDate}
          mode="date"
          display="default"
          onChange={(event, selectedDate) => {
            if (event.type === "dismissed") {
              setAndroidPickerStage(null);
              return;
            }
            if (event.type === "set" && selectedDate) {
              setTempDueDate(selectedDate);
              setAndroidPickerStage("time");
            }
          }}
          minimumDate={new Date()}
        />
      )}

      {Platform.OS === "android" && androidPickerStage === "time" && (
        <DateTimePicker
          value={tempDueDate}
          mode="time"
          display="default"
          minuteInterval={15}
          onChange={(event, selectedDate) => {
            if (event.type === "dismissed") {
              setAndroidPickerStage(null);
              return;
            }
            if (event.type === "set" && selectedDate) {
              setAndroidPickerStage(null);
              commitDueDate(selectedDate);
            }
          }}
        />
      )}

      <PageSheetModal
        visible={isDueDatePickerOpen && Platform.OS === "ios"}
        onClose={() => setIsDueDatePickerOpen(false)}
        onConfirm={() => {
          commitDueDate(tempDueDate);
          setIsDueDatePickerOpen(false);
        }}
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
              value={tempDueDate}
              mode="datetime"
              display="inline"
              minuteInterval={15}
              onChange={(_event, selectedDate) => {
                if (selectedDate) {
                  setTempDueDate(selectedDate);
                }
              }}
              minimumDate={new Date()}
            />
          </View>
          {pinDetails?.dueDateTime && (
            <SecondaryButton
              buttonText="Remove Due Date"
              onButtonPress={() => {
                updatePin({
                  pinId: currentPinId,
                  updateObject: {
                    dueDateTime: null,
                  },
                }).catch(() => {
                  toast.error("Failed to remove due date");
                });
                mixpanel.track("Due Date Removed", { context: "pin_details" });
                setIsDueDatePickerOpen(false);
              }}
              style={{ ...styles.removeButton, borderColor: Colors.red.medium }}
              textStyle={{
                ...styles.removeButtonText,
                color: Colors.red.medium,
              }}
            />
          )}
        </View>
      </PageSheetModal>
    </View>
  );
};

export default InfoPinScreen;

const styles = StyleSheet.create({
  screenContainer: {
    flex: 1,
  },
  conversionBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderTopWidth: 0.5,
    borderBottomWidth: 0.5,
  },
  conversionBannerText: {
    flex: 1,
    fontSize: 14,
    fontWeight: "500",
  },
  container: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    paddingBottom: 100,
    flexGrow: 1,
    gap: 20,
  },
  statusButtonContainer: {
    alignSelf: "flex-start",
  },
  equipmentContainer: {
    gap: 8,
    paddingTop: 4,
  },
  equipmentName: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 2,
  },
  equipmentDetail: {
    fontSize: 12,
    marginTop: 1,
    opacity: 0.8,
  },
  equipmentChevron: {
    alignSelf: "center",
    paddingLeft: 12,
  },
  addEquipmentButton: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 0.5,
    marginTop: 6,
  },
  addEquipmentText: {
    fontSize: 13,
    fontWeight: "500",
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
    marginBottom: 16,
  },
  removeButton: {},
  removeButtonText: {},
  partOfProjectSection: {
    gap: 8,
  },
  partOfProjectLabel: {
    fontSize: 12,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.4,
    paddingHorizontal: 4,
  },
  partOfProjectCaption: {
    fontSize: 11,
    fontStyle: "italic",
    paddingHorizontal: 4,
  },
});
