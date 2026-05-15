import dayjs from "dayjs";
import { useRouter } from "expo-router";
import { useState } from "react";
import { toast } from "sonner-native";
import { DEFAULT_TIMEZONE } from "src/constants";
import useCreatePin from "src/hooks/pins/useCreatePin";
import { mixpanel } from "src/mixpanel";
import {
  useNewSeriesActions,
  useNewSeriesState,
} from "src/stores/newSeriesStore";
import { useUserProfile } from "src/stores/userProfileStore";

const useCreateSeries = () => {
  const router = useRouter();
  const { createPin } = useCreatePin();
  const [isLoading, setIsLoading] = useState(false);
  const userProfile = useUserProfile();
  const state = useNewSeriesState();
  const { resetState } = useNewSeriesActions();

  const isFormValid =
    !!state.title.trim() &&
    !!state.assignee &&
    !!state.recurrence.firstOccurrenceDate;

  const submitSeries = async (
    locationParams: {
      coordinates: { latitude: number; longitude: number } | null;
      levelId: string;
      mappedinLocationId?: string;
    },
    overrideEquipmentId?: string,
  ) => {
    if (!state.assignee || !state.title.trim()) return;

    setIsLoading(true);
    try {
      let departmentId: string | null = null;
      let assigneeId: string | null = null;

      if (state.assignee.department) {
        departmentId = state.assignee.department.id;
      } else if (state.assignee.user) {
        departmentId = state.assignee.assignedToDepartment.id;
        assigneeId = state.assignee.user.id;
      }

      const validCoordinates =
        locationParams.coordinates &&
        (locationParams.coordinates.latitude !== 0 ||
          locationParams.coordinates.longitude !== 0)
          ? `${locationParams.coordinates.latitude},${locationParams.coordinates.longitude}`
          : null;

      let endDateTime: string | null = null;
      if (state.endCondition === "after_date" && state.endDate) {
        endDateTime = dayjs(state.endDate).toISOString();
      }

      const value = {
        urgent: false,
        title: state.title,
        description: state.description || undefined,
        coordinates: validCoordinates,
        levelId: locationParams.levelId,
        mappedinLocationId: locationParams.mappedinLocationId,
        departmentId,
        assigneeId,
        isPrivate: state.isPrivate,
        mediaIds: state.media.filter((m) => m.id).map((m) => m.id!),
        equipmentId: overrideEquipmentId ?? state.equipmentId ?? null,
        inventoryId: state.inventoryId || null,
        reportedById: userProfile.id,
        dueDateTime: null,
        checklistItems:
          state.checklistItems.length > 0
            ? state.checklistItems.map((item) => item.text).filter(Boolean)
            : undefined,
        recurrenceConfig: {
          enabled: true,
          frequency: state.recurrence.frequency,
          time: state.recurrence.time,
          firstOccurrenceDate: state.recurrence.firstOccurrenceDate,
          daysToComplete: state.recurrence.daysToComplete,
          hourlyStartTime: state.recurrence.hourlyStartTime,
          hourlyEndTime: state.recurrence.hourlyEndTime,
          timezone: state.recurrence.timezone || DEFAULT_TIMEZONE,
          endDateTime,
        },
        followerIds: state.followers.map((f) => f.id),
        tags: state.tags.join(","),
        groupId: state.group?.id || null,
        aiAssisted: state.aiAssisted,
        aiModel: state.aiModel || undefined,
      };

      const response = await createPin(value);

      mixpanel.track("Series Created", {
        frequency: state.recurrence.frequency,
        endCondition: state.endCondition,
        hasChecklist: state.checklistItems.length > 0,
        hasEquipment: !!state.equipmentId,
        aiAssisted: state.aiAssisted,
      });

      const result = response.data as
        | { recurrenceId?: string; id?: string }
        | undefined;
      const seriesId = result?.recurrenceId;

      toast.success("Recurring pin created successfully", {
        action: seriesId
          ? {
              label: "View",
              onClick: () => router.push(`/(protected)/series/${seriesId}`),
            }
          : undefined,
      });

      resetState();
      router.dismissTo("/(protected)/(tabs)/pins");
    } catch (error) {
      console.log(error, "error creating series");
      toast.error("Failed to create series");
      setIsLoading(false);
    }
  };

  return {
    submitSeries,
    isLoading,
    isFormValid,
  };
};

export default useCreateSeries;
