import { Feather } from "@expo/vector-icons";
import dayjs from "dayjs";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Spinner, UserAvatar } from "shared/components";
import OptionCard from "shared/components/ui/OptionCard";
import OverlappingAvatars from "shared/components/ui/OverlappingAvatars";
import { toast } from "sonner-native";
import { STATUS_OPTIONS_MAP } from "src/constants";
import PinCard from "src/features/pins/list/PinCard";
import { useSeriesDetails } from "src/hooks/series";
import useSeriesMutations from "src/hooks/series/useSeriesMutations";
import { useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";
import { SeriesScheduleCard } from "src/shared/components/series";
import {
  formatRecurrenceSummary,
  getSeriesStatus,
} from "src/shared/recurringPins";
import { useHasPermission } from "src/stores";
import { useLevels, useTimezone } from "src/stores/tenantStore";
import { formatLocationWithLevel } from "src/utils/levels";

export default function SeriesDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const timezone = useTimezone();
  const levels = useLevels();
  const ThemeColors = useThemeColors();

  const canWritePins = useHasPermission("pins.write");
  const { series, isLoading, refetch } = useSeriesDetails(id);
  const { pauseSeries, resumeSeries, isPausingSeries, isResumingSeries } =
    useSeriesMutations();

  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    mixpanel.track("Page Viewed", { page: "Series Detail" });
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  if (isLoading) {
    return <Spinner />;
  }

  if (!series) {
    return (
      <View style={styles.emptyState}>
        <Feather
          name="alert-circle"
          size={40}
          color={ThemeColors.ui.textSecondary}
        />
        <Text style={[styles.emptyTitle, { color: ThemeColors.ui.text }]}>
          Series not found
        </Text>
      </View>
    );
  }

  const { isEnded, isScheduledToEnd, isPaused } = getSeriesStatus(series);
  const scheduleSummary = formatRecurrenceSummary(series, true, true, timezone);
  const creatorName = series.createdBy
    ? `${series.createdBy.firstName} ${series.createdBy.lastName}`
    : null;

  const assigneeName = series.assignee
    ? `${series.assignee.firstName} ${series.assignee.lastName}`
    : null;
  const departmentName = series.department?.name || null;
  const followerCount = series.followers?.length || 0;
  const checklistCount = series.checklistItems?.length || 0;
  const formFieldCount = series.formFields?.length || 0;

  const handleViewAllInstances = () => {
    mixpanel.track("Recurring Pin Action", { action: "View All Instances" });
    router.push({
      pathname: "/(protected)/series/all-instances",
      params: { seriesId: series.id },
    });
  };

  const handleEditSchedule = () => {
    mixpanel.track("Recurring Pin Action", { action: "Edit Schedule" });
    router.push({
      pathname: "/(protected)/series/edit-schedule",
      params: { seriesId: series.id },
    });
  };

  const handleCloneSeries = () => {
    mixpanel.track("Recurring Pin Action", { action: "Clone Series" });
    router.push({
      pathname: "/(protected)/series/clone-series",
      params: { seriesId: series.id },
    });
  };

  const handleManageGroup = () => {
    mixpanel.track("Recurring Pin Action", { action: "Manage Group" });
    router.push({
      pathname: "/(protected)/series/manage-group",
      params: { seriesId: series.id },
    });
  };

  const handlePauseResumeSeries = async () => {
    if (isEnded) {
      toast.error("Cannot pause/resume an ended series");
      return;
    }
    try {
      if (isPaused) {
        mixpanel.track("Recurring Pin Action", { action: "Resume Series" });
        await resumeSeries(series.id);
        toast.success("Series resumed");
      } else {
        mixpanel.track("Recurring Pin Action", { action: "Pause Series" });
        await pauseSeries(series.id);
        toast.success("Series paused");
      }
    } catch {
      toast.error("Failed to update series");
    }
  };

  const handleEndSeries = () => {
    if (isEnded) {
      toast.error("This series has already been ended");
      return;
    }
    mixpanel.track("Recurring Pin Action", { action: "End Series" });
    router.push({
      pathname: "/(protected)/series/end-series",
      params: { seriesId: series.id },
    });
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: ThemeColors.ui.background }]}
      contentContainerStyle={styles.scrollContent}
      contentInsetAdjustmentBehavior="automatic"
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
      showsVerticalScrollIndicator={false}
    >
      <SeriesScheduleCard
        title={series.title}
        description={series.description}
        scheduleSummary={scheduleSummary}
        nextOccurrence={series.nextOccurrence}
        endDateTime={series.endDateTime}
        isEnded={isEnded}
        isPaused={isPaused}
        occurrenceCount={series.occurrenceCount}
        instanceCounts={series.instanceCounts}
      />

      {series.latestInstance && (
        <View style={styles.section}>
          <Text
            style={[
              styles.sectionHeader,
              { color: ThemeColors.ui.textSecondary },
            ]}
          >
            LATEST INSTANCE
          </Text>
          <PinCard
            isUser={!!series.latestInstance.assignee}
            department={series.latestInstance.department}
            assignee={series.latestInstance.assignee}
            title={series.latestInstance.title}
            createdAt={series.latestInstance.createdAt}
            urgent={series.latestInstance.urgent}
            onPress={() =>
              router.push({
                pathname: "/(protected)/pins/[id]",
                params: { id: series.latestInstance!.id },
              })
            }
            dueDateTime={series.latestInstance.dueDateTime}
            resolved={!!series.latestInstance.completion}
            completedAt={series.latestInstance.completion?.completedAt}
            isPrivate={series.latestInstance.isPrivate}
            locationName={formatLocationWithLevel(
              series.latestInstance.location?.name,
              series.latestInstance.levelId,
              levels,
            )}
            status={STATUS_OPTIONS_MAP[series.latestInstance.status]}
            equipmentName={series.latestInstance.equipment?.name}
            isRecurring
            isCancelled={series.latestInstance.status === "CANCELLED"}
            convertedToIncident={!!series.latestInstance.convertedToIncident}
            compact
          />
        </View>
      )}

      <View style={styles.section}>
        <Text
          style={[
            styles.sectionHeader,
            { color: ThemeColors.ui.textSecondary },
          ]}
        >
          DETAILS
        </Text>
        <View
          style={[styles.detailsCard, { backgroundColor: ThemeColors.ui.card }]}
        >
          <View style={styles.detailRow}>
            <Text
              style={[
                styles.detailLabel,
                { color: ThemeColors.ui.textSecondary },
              ]}
            >
              Status
            </Text>
            <View style={styles.badgeRow}>
              <Text
                style={[
                  styles.statusBadge,
                  isEnded && {
                    backgroundColor: ThemeColors.statusBg.ended,
                    color: ThemeColors.red.medium,
                  },
                  isPaused &&
                    !isEnded && {
                      backgroundColor: ThemeColors.statusBg.paused,
                      color: ThemeColors.orange.medium,
                    },
                  !isPaused &&
                    !isEnded && {
                      backgroundColor: ThemeColors.statusBg.active,
                      color: ThemeColors.green.medium,
                    },
                ]}
              >
                {isEnded ? "Ended" : isPaused ? "Paused" : "Active"}
              </Text>
              {series.urgent && (
                <View
                  style={[
                    styles.urgentBadge,
                    { backgroundColor: ThemeColors.red.light },
                  ]}
                >
                  <Feather
                    name="alert-circle"
                    size={12}
                    color={ThemeColors.red.medium}
                  />
                  <Text
                    style={[
                      styles.urgentText,
                      { color: ThemeColors.red.medium },
                    ]}
                  >
                    High Priority
                  </Text>
                </View>
              )}
            </View>
          </View>

          <View
            style={[
              styles.divider,
              { backgroundColor: ThemeColors.ui.separator },
            ]}
          />

          <View style={styles.detailRow}>
            <Text
              style={[
                styles.detailLabel,
                { color: ThemeColors.ui.textSecondary },
              ]}
            >
              Assigned to
            </Text>
            <View style={styles.assigneeRow}>
              {(series.assignee || series.department) && (
                <UserAvatar
                  user={series.assignee}
                  department={series.department}
                  size={28}
                />
              )}
              <View style={styles.assigneeTextContainer}>
                <Text
                  style={[styles.detailValue, { color: ThemeColors.ui.text }]}
                >
                  {assigneeName || departmentName || "Unassigned"}
                </Text>
                {assigneeName && departmentName && (
                  <Text
                    style={[
                      styles.departmentText,
                      { color: ThemeColors.ui.textSecondary },
                    ]}
                  >
                    {departmentName}
                  </Text>
                )}
              </View>
            </View>
          </View>

          <View
            style={[
              styles.divider,
              { backgroundColor: ThemeColors.ui.separator },
            ]}
          />

          <View style={styles.detailRow}>
            <Text
              style={[
                styles.detailLabel,
                { color: ThemeColors.ui.textSecondary },
              ]}
            >
              Created by
            </Text>
            <View style={[styles.assigneeRow, { gap: 8 }]}>
              {series.createdBy && (
                <UserAvatar user={series.createdBy} size={28} />
              )}
              <View style={styles.assigneeTextContainer}>
                <Text
                  style={[styles.detailValue, { color: ThemeColors.ui.text }]}
                >
                  {creatorName || "Unknown"}
                </Text>
                {series.createdAt && (
                  <Text
                    style={[
                      styles.departmentText,
                      { color: ThemeColors.ui.textSecondary },
                    ]}
                  >
                    {dayjs(series.createdAt).format("MMM D, YYYY [at] h:mm A")}
                  </Text>
                )}
              </View>
            </View>
          </View>

          <View
            style={[
              styles.divider,
              { backgroundColor: ThemeColors.ui.separator },
            ]}
          />

          <View style={styles.detailRow}>
            <Text
              style={[
                styles.detailLabel,
                { color: ThemeColors.ui.textSecondary },
              ]}
            >
              Location
            </Text>
            <View style={styles.detailContent}>
              <Feather
                name="map-pin"
                size={14}
                color={
                  series.location
                    ? ThemeColors.ui.text
                    : ThemeColors.ui.textSecondary
                }
              />
              <Text
                style={[
                  styles.detailValue,
                  {
                    color: series.location
                      ? ThemeColors.ui.text
                      : ThemeColors.ui.textSecondary,
                  },
                ]}
              >
                {series.location?.name || "No location"}
              </Text>
            </View>
          </View>

          {series.equipment && (
            <>
              <View
                style={[
                  styles.divider,
                  { backgroundColor: ThemeColors.ui.separator },
                ]}
              />
              <TouchableOpacity
                style={styles.detailRow}
                activeOpacity={0.7}
                onPress={() =>
                  router.push(`/(protected)/equipment/${series.equipment.id}`)
                }
              >
                <Text
                  style={[
                    styles.detailLabel,
                    { color: ThemeColors.ui.textSecondary },
                  ]}
                >
                  Equipment
                </Text>
                <View style={styles.detailContent}>
                  <Feather name="tool" size={14} color={ThemeColors.ui.text} />
                  <Text
                    style={[styles.detailValue, { color: ThemeColors.ui.text }]}
                  >
                    {series.equipment.name}
                  </Text>
                  <Feather
                    name="chevron-right"
                    size={14}
                    color={ThemeColors.ui.textSecondary}
                  />
                </View>
              </TouchableOpacity>
            </>
          )}

          <View
            style={[
              styles.divider,
              { backgroundColor: ThemeColors.ui.separator },
            ]}
          />

          <TouchableOpacity
            style={styles.detailRow}
            activeOpacity={0.7}
            disabled={followerCount === 0}
            onPress={() =>
              router.push({
                pathname: "/(protected)/series/followers-view",
                params: { seriesId: series.id },
              })
            }
          >
            <Text
              style={[
                styles.detailLabel,
                { color: ThemeColors.ui.textSecondary },
              ]}
            >
              Followers
            </Text>
            <View style={styles.followersTappableRow}>
              {followerCount > 0 ? (
                <OverlappingAvatars size={30} maxVisible={5}>
                  {series.followers!.map((f) => (
                    <UserAvatar
                      key={f.user.id}
                      user={f.user}
                      size={28}
                      style={{
                        ...styles.overlappingAvatar,
                        borderColor: ThemeColors.ui.card,
                      }}
                    />
                  ))}
                </OverlappingAvatars>
              ) : (
                <Text
                  style={[
                    styles.detailValue,
                    { color: ThemeColors.ui.textSecondary },
                  ]}
                >
                  No followers
                </Text>
              )}
              {followerCount > 0 && (
                <Feather
                  name="chevron-right"
                  size={16}
                  color={ThemeColors.ui.textSecondary}
                />
              )}
            </View>
          </TouchableOpacity>

          {series.pinGroup && (
            <>
              <View
                style={[
                  styles.divider,
                  { backgroundColor: ThemeColors.ui.separator },
                ]}
              />
              <View style={styles.detailRow}>
                <Text
                  style={[
                    styles.detailLabel,
                    { color: ThemeColors.ui.textSecondary },
                  ]}
                >
                  Group
                </Text>
                <View style={styles.detailContent}>
                  <Feather
                    name="layers"
                    size={14}
                    color={ThemeColors.blue.medium}
                  />
                  <Text
                    style={[styles.detailValue, { color: ThemeColors.ui.text }]}
                  >
                    {series.pinGroup.title}
                  </Text>
                </View>
              </View>
            </>
          )}

          {checklistCount > 0 && (
            <>
              <View
                style={[
                  styles.divider,
                  { backgroundColor: ThemeColors.ui.separator },
                ]}
              />
              <View style={styles.detailRow}>
                <Text
                  style={[
                    styles.detailLabel,
                    { color: ThemeColors.ui.textSecondary },
                  ]}
                >
                  Checklist
                </Text>
                <View style={styles.checklistContainer}>
                  {series.checklistItems!.map((item, i) => (
                    <View key={i} style={styles.checklistItemRow}>
                      <Feather
                        name="square"
                        size={14}
                        color={ThemeColors.ui.textSecondary}
                      />
                      <Text
                        style={[
                          styles.checklistItemText,
                          { color: ThemeColors.ui.text },
                        ]}
                      >
                        {item.text}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            </>
          )}

          {formFieldCount > 0 && (
            <>
              <View
                style={[
                  styles.divider,
                  { backgroundColor: ThemeColors.ui.separator },
                ]}
              />
              <View style={styles.detailRow}>
                <Text
                  style={[
                    styles.detailLabel,
                    { color: ThemeColors.ui.textSecondary },
                  ]}
                >
                  Form Fields
                </Text>
                <View style={styles.checklistContainer}>
                  {series.formFields!.map((field, i) => (
                    <View key={i} style={styles.checklistItemRow}>
                      <Feather
                        name="file-text"
                        size={14}
                        color={ThemeColors.ui.textSecondary}
                      />
                      <Text
                        style={[
                          styles.checklistItemText,
                          { color: ThemeColors.ui.text },
                        ]}
                      >
                        {field.name}
                        {field.required && (
                          <Text style={{ color: ThemeColors.red.medium }}>
                            {" "}
                            (Required)
                          </Text>
                        )}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            </>
          )}
        </View>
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
        <View
          style={[styles.hintRow, { backgroundColor: ThemeColors.ui.card }]}
        >
          <Feather name="info" size={13} color={ThemeColors.blue.medium} />
          <Text
            style={[styles.hintText, { color: ThemeColors.ui.textSecondary }]}
          >
            To edit details like assignee, location, or followers, open a pin
            instance and choose to apply changes to the entire series.
          </Text>
        </View>
        <View style={styles.optionsContainer}>
          <OptionCard
            icon="calendar"
            iconColor={
              series.occurrenceCount > 0
                ? ThemeColors.blue.medium
                : ThemeColors.ui.textSecondary
            }
            iconBackgroundColor={
              series.occurrenceCount > 0
                ? ThemeColors.iconBg.blue
                : ThemeColors.ui.separator
            }
            title="View All Instances"
            description={
              series.occurrenceCount > 0
                ? "See all occurrences in this series"
                : "No instances yet"
            }
            onPress={handleViewAllInstances}
            disabled={series.occurrenceCount === 0}
            descriptionNumberOfLines={1}
          />

          {canWritePins && (
            <OptionCard
              icon="edit-2"
              iconColor={ThemeColors.blue.medium}
              iconBackgroundColor={ThemeColors.iconBg.blue}
              title="Edit Schedule"
              description="Change time or due date"
              onPress={handleEditSchedule}
              disabled={isEnded}
              descriptionNumberOfLines={1}
            />
          )}

          {canWritePins && (
            <OptionCard
              icon="refresh-cw"
              iconColor={ThemeColors.green.medium}
              iconBackgroundColor={ThemeColors.iconBg.green}
              title="Clone Series"
              description="Create a copy with same settings"
              onPress={handleCloneSeries}
              descriptionNumberOfLines={1}
            />
          )}

          {canWritePins && (
            <OptionCard
              icon="layers"
              iconColor={ThemeColors.purple.medium}
              iconBackgroundColor={ThemeColors.iconBg.purple}
              title="Manage Group"
              description={
                series.pinGroup ? series.pinGroup.title : "Series not in group"
              }
              onPress={handleManageGroup}
              descriptionNumberOfLines={1}
            />
          )}

          {canWritePins && (
            <OptionCard
              icon={isPaused ? "play-circle" : "pause-circle"}
              iconColor={
                isEnded
                  ? ThemeColors.ui.textSecondary
                  : isPaused
                    ? ThemeColors.green.medium
                    : ThemeColors.orange.medium
              }
              iconBackgroundColor={
                isEnded
                  ? ThemeColors.ui.separator
                  : isPaused
                    ? ThemeColors.iconBg.green
                    : ThemeColors.iconBg.orange
              }
              title={
                isPausingSeries
                  ? "Pausing..."
                  : isResumingSeries
                    ? "Resuming..."
                    : isPaused
                      ? "Resume Series"
                      : "Pause Series"
              }
              description={
                isEnded
                  ? "Series has ended"
                  : isPaused
                    ? "Continue creating new instances"
                    : "Temporarily stop new instances"
              }
              onPress={handlePauseResumeSeries}
              disabled={isEnded || isPausingSeries || isResumingSeries}
              descriptionNumberOfLines={1}
            />
          )}

          {canWritePins && (
            <OptionCard
              icon="x"
              iconColor={
                isEnded ? ThemeColors.ui.textSecondary : ThemeColors.red.medium
              }
              iconBackgroundColor={
                isEnded ? ThemeColors.ui.separator : ThemeColors.iconBg.red
              }
              title={isScheduledToEnd ? "Change End Date" : "End Series"}
              description={
                isEnded
                  ? "Series has ended"
                  : isScheduledToEnd
                    ? `Ending ${dayjs(series.endDateTime).format("MMM D, YYYY")}`
                    : "Stop creating new instances"
              }
              onPress={handleEndSeries}
              disabled={isEnded}
              descriptionNumberOfLines={1}
            />
          )}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 100,
    gap: 20,
  },
  detailsCard: {
    borderRadius: 10,
    paddingHorizontal: 16,
  },
  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
  },
  statusBadge: {
    fontSize: 13,
    fontWeight: "600",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    overflow: "hidden",
  },
  urgentBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  urgentText: {
    fontSize: 13,
    fontWeight: "600",
  },
  detailRow: {
    paddingVertical: 16,
  },
  detailLabel: {
    fontSize: 14,
    fontWeight: "400",
    marginBottom: 8,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: "500",
  },
  detailContent: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
  },
  followersTappableRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  overlappingAvatar: {
    borderWidth: 2,
    borderRadius: 15,
  },
  assigneeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  assigneeTextContainer: {
    flex: 1,
  },
  departmentText: {
    fontSize: 12,
    fontWeight: "400",
    marginTop: 2,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
  },
  checklistContainer: {
    gap: 6,
    marginTop: 4,
  },
  checklistItemRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  checklistItemText: {
    fontSize: 14,
    lineHeight: 20,
    flex: 1,
  },
  hintRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 6,
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
  },
  hintText: {
    fontSize: 12,
    lineHeight: 17,
    flex: 1,
  },
  section: {
    gap: 2,
    marginBottom: 12,
  },
  sectionHeader: {
    fontSize: 12.5,
    fontWeight: "400",
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  optionsContainer: {
    gap: 12,
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 40,
    gap: 12,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: "600",
    textAlign: "center",
  },
});
