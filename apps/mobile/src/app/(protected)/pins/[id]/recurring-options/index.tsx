import dayjs from "dayjs";
import { useLocalSearchParams, useRouter } from "expo-router";
import { usePinDetails } from "hooks";
import { useEffect, useRef } from "react";
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import OptionCard from "shared/components/ui/OptionCard";
import { toast } from "sonner-native";
import { useSeriesMutations } from "src/hooks/series";
import { useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";
import { SeriesScheduleCard } from "src/shared/components/series";
import {
  formatRecurrenceSummary,
  getSeriesStatus,
} from "src/shared/recurringPins";
import { useTimezone } from "src/stores/tenantStore";

const RecurringPinOptionsScreen = () => {
  const router = useRouter();
  const timezone = useTimezone();
  const ThemeColors = useThemeColors();
  const { id: pinId } = useLocalSearchParams<{ id: string }>();
  const { pin: pinDetails, refetch } = usePinDetails(pinId);
  const scrollViewRef = useRef<ScrollView>(null);
  const { pauseSeries, resumeSeries, isPausingSeries, isResumingSeries } =
    useSeriesMutations();

  useEffect(() => {
    mixpanel.track("Recurring Pin Action", { action: "Options Menu Opened" });
  }, []);

  const recurrenceData = pinDetails?.recurrence;

  const {
    isEnded: isSeriesAlreadyEnded,
    isScheduledToEnd,
    isPaused: isSeriesPaused,
  } = getSeriesStatus(recurrenceData);
  const isSeriesInactive = !recurrenceData?.active;

  const scheduleSummary = formatRecurrenceSummary(
    recurrenceData,
    false,
    true,
    timezone,
  );

  const getInstanceDueDate = () => {
    if (pinDetails?.dueDateTime) {
      return dayjs(pinDetails.dueDateTime);
    }

    const daysToComplete = recurrenceData?.daysToComplete;

    if (pinDetails?.createdAt && daysToComplete && daysToComplete > 0) {
      return dayjs(pinDetails.createdAt).add(daysToComplete, "day");
    }

    return pinDetails?.createdAt ? dayjs(pinDetails.createdAt) : dayjs();
  };

  const instanceDueDate = getInstanceDueDate();
  const instanceDate = instanceDueDate.format("MMMM D, YYYY [at] h:mm A");
  const isOverdue =
    instanceDueDate.isBefore(dayjs()) &&
    pinDetails?.status !== "COMPLETE" &&
    pinDetails?.status !== "CANCELLED";
  const instanceDateShort = instanceDueDate
    .format("MMM D, YYYY [at] h:mm A")
    .toUpperCase();

  const isInstanceCancelled = pinDetails?.status === "CANCELLED";
  const isInstanceCompleted =
    pinDetails?.status === "COMPLETE" || !!pinDetails?.completion;
  const isCancelInstanceDisabled = isInstanceCancelled || isInstanceCompleted;

  const handleCancelInstance = () => {
    if (isCancelInstanceDisabled) {
      let message = "";
      if (isInstanceCancelled) {
        message = "This instance is already cancelled";
      } else if (isInstanceCompleted) {
        message = "This instance is already completed";
      }
      toast(message);
      return;
    }

    mixpanel.track("Recurring Pin Action", { action: "Cancel Instance" });
    router.push(`/(protected)/pins/${pinId}/recurring-options/cancel-instance`);
  };

  const handleViewAllInstances = () => {
    mixpanel.track("Recurring Pin Action", { action: "View All Instances" });
    router.push(`/(protected)/pins/${pinId}/recurring-options/all-instances`);
  };

  const handleEditSchedule = () => {
    mixpanel.track("Recurring Pin Action", { action: "Edit Schedule" });
    router.push(`/(protected)/pins/${pinId}/recurring-options/edit-schedule`);
  };

  const handleCloneSeries = () => {
    mixpanel.track("Recurring Pin Action", { action: "Clone Series" });
    router.push(`/(protected)/pins/${pinId}/recurring-options/clone-series`);
  };

  const handleManageGroup = () => {
    mixpanel.track("Recurring Pin Action", { action: "Manage Group" });
    router.push(`/(protected)/pins/${pinId}/recurring-options/manage-group`);
  };

  const handleViewSeriesDetails = () => {
    const recurrenceId = pinDetails?.recurrence?.id;
    if (!recurrenceId) return;
    mixpanel.track("Recurring Pin Action", { action: "View Series Details" });
    router.dismiss();
    router.push(`/(protected)/series/${recurrenceId}`);
  };

  const handlePauseResumeSeries = async () => {
    if (isSeriesAlreadyEnded || isSeriesInactive) {
      toast.error("Cannot pause/resume an ended or inactive series");
      return;
    }

    const recurrenceId = pinDetails?.recurrence?.id;
    if (!recurrenceId) {
      toast.error("Series not found");
      return;
    }

    try {
      if (isSeriesPaused) {
        mixpanel.track("Recurring Pin Action", { action: "Resume Series" });
        await resumeSeries(recurrenceId);
        toast.success("Series resumed");
      } else {
        mixpanel.track("Recurring Pin Action", { action: "Pause Series" });
        await pauseSeries(recurrenceId);
        toast.success("Series paused");
      }
      refetch();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Failed to update series");
    }
  };

  const handleEndSeries = () => {
    if (isSeriesAlreadyEnded) {
      toast("This series has already been ended");
      return;
    }

    mixpanel.track("Recurring Pin Action", { action: "End Series" });
    router.push(`/(protected)/pins/${pinId}/recurring-options/end-series`);
  };

  return (
    <>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={[
          styles.container,
          { backgroundColor: ThemeColors.ui.background },
        ]}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
      >
        <ScrollView
          ref={scrollViewRef}
          style={[
            styles.contentContainer,
            { backgroundColor: ThemeColors.ui.background },
          ]}
          contentContainerStyle={styles.scrollContent}
          contentInsetAdjustmentBehavior="automatic"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          onScrollBeginDrag={() => {
            Keyboard.dismiss();
          }}
        >
          <SeriesScheduleCard
            title={pinDetails?.title || ""}
            scheduleSummary={scheduleSummary}
            nextOccurrence={recurrenceData?.nextOccurrence}
            endDateTime={recurrenceData?.endDateTime}
            isEnded={isSeriesAlreadyEnded}
            isPaused={isSeriesPaused}
            instanceDueDate={instanceDate}
            isInstanceOverdue={isOverdue}
          />

          <View style={styles.section}>
            <Text
              style={[
                styles.sectionHeader,
                { color: ThemeColors.ui.textSecondary },
              ]}
            >
              THIS INSTANCE · DUE {instanceDateShort}
            </Text>
            {isInstanceCancelled ? (
              <View
                style={[
                  styles.cancelledInstanceContainer,
                  { backgroundColor: ThemeColors.ui.separator },
                ]}
              >
                <Text
                  style={[
                    styles.cancelledInstanceText,
                    { color: ThemeColors.ui.textSecondary },
                  ]}
                >
                  Instance cancelled
                </Text>
              </View>
            ) : (
              <TouchableOpacity
                style={[
                  styles.actionButton,
                  { backgroundColor: ThemeColors.iconBg.red },
                  isCancelInstanceDisabled && {
                    backgroundColor: ThemeColors.ui.separator,
                    opacity: 0.6,
                  },
                ]}
                onPress={handleCancelInstance}
                activeOpacity={isCancelInstanceDisabled ? 1 : 0.7}
              >
                <Text
                  style={[
                    styles.actionButtonText,
                    { color: ThemeColors.red.medium },
                    isCancelInstanceDisabled && {
                      color: ThemeColors.ui.textSecondary,
                    },
                  ]}
                >
                  Cancel Instance
                </Text>
              </TouchableOpacity>
            )}
          </View>

          <View style={styles.section}>
            <Text
              style={[
                styles.sectionHeader,
                { color: ThemeColors.ui.textSecondary },
              ]}
            >
              MANAGE SERIES
            </Text>

            <View style={styles.optionsContainer}>
              <OptionCard
                icon="eye"
                iconColor={ThemeColors.blue.medium}
                iconBackgroundColor={ThemeColors.iconBg.blue}
                title="View Series Details"
                description="Open the full series detail page"
                onPress={handleViewSeriesDetails}
                accessory="chevron"
                descriptionNumberOfLines={1}
              />

              <OptionCard
                icon="calendar"
                iconColor={ThemeColors.blue.medium}
                iconBackgroundColor={ThemeColors.iconBg.blue}
                title="View All Instances"
                description="See all occurrences in this series"
                onPress={handleViewAllInstances}
                accessory="chevron"
                descriptionNumberOfLines={1}
              />

              <OptionCard
                icon="edit-2"
                iconColor={ThemeColors.blue.medium}
                iconBackgroundColor={ThemeColors.iconBg.blue}
                title="Edit Schedule"
                description="Change frequency, time, or location"
                onPress={handleEditSchedule}
                accessory="chevron"
                descriptionNumberOfLines={1}
              />

              <OptionCard
                icon="refresh-cw"
                iconColor={ThemeColors.green.medium}
                iconBackgroundColor={ThemeColors.iconBg.green}
                title="Clone Series"
                description="Create a copy with same settings"
                onPress={handleCloneSeries}
                accessory="chevron"
                descriptionNumberOfLines={1}
              />

              <OptionCard
                icon="layers"
                iconColor={ThemeColors.purple.medium}
                iconBackgroundColor={ThemeColors.iconBg.purple}
                title="Manage Group"
                description={
                  pinDetails?.pinGroup
                    ? pinDetails.pinGroup.title
                    : "Series not in group"
                }
                onPress={handleManageGroup}
                accessory="chevron"
                descriptionNumberOfLines={1}
              />

              <OptionCard
                icon={isSeriesPaused ? "play-circle" : "pause-circle"}
                iconColor={
                  isSeriesAlreadyEnded || isSeriesInactive
                    ? ThemeColors.ui.textSecondary
                    : isSeriesPaused
                      ? ThemeColors.green.medium
                      : ThemeColors.orange.medium
                }
                iconBackgroundColor={
                  isSeriesAlreadyEnded || isSeriesInactive
                    ? ThemeColors.ui.separator
                    : isSeriesPaused
                      ? ThemeColors.iconBg.green
                      : ThemeColors.iconBg.orange
                }
                title={
                  isPausingSeries
                    ? "Pausing..."
                    : isResumingSeries
                      ? "Resuming..."
                      : isSeriesPaused
                        ? "Resume Series"
                        : "Pause Series"
                }
                description={
                  isSeriesAlreadyEnded || isSeriesInactive
                    ? "Series has ended"
                    : isSeriesPaused
                      ? "Continue creating new instances"
                      : "Temporarily stop new instances"
                }
                onPress={handlePauseResumeSeries}
                accessory="chevron"
                disabled={
                  isSeriesAlreadyEnded ||
                  isSeriesInactive ||
                  isPausingSeries ||
                  isResumingSeries
                }
                descriptionNumberOfLines={1}
              />

              <OptionCard
                icon="x"
                iconColor={
                  isSeriesAlreadyEnded
                    ? ThemeColors.ui.textSecondary
                    : ThemeColors.red.medium
                }
                iconBackgroundColor={
                  isSeriesAlreadyEnded
                    ? ThemeColors.ui.separator
                    : ThemeColors.iconBg.red
                }
                title={isScheduledToEnd ? "Change End Date" : "End Series"}
                description={
                  isSeriesAlreadyEnded
                    ? "Series has ended"
                    : isScheduledToEnd
                      ? `Ending ${dayjs(recurrenceData?.endDateTime).format("MMM D, YYYY")}`
                      : "Stop creating new instances"
                }
                onPress={handleEndSeries}
                accessory="chevron"
                disabled={isSeriesAlreadyEnded}
                descriptionNumberOfLines={1}
              />
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </>
  );
};

export default RecurringPinOptionsScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
    gap: 20,
  },
  section: {
    gap: 6,
  },
  optionsContainer: {
    gap: 12,
  },
  sectionHeader: {
    fontSize: 12.5,
    fontWeight: "400",
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  actionButton: {
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  actionButtonText: {
    fontSize: 15,
    fontWeight: "400",
  },
  cancelledInstanceContainer: {
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelledInstanceText: {
    fontSize: 15,
    fontWeight: "400",
  },
});
