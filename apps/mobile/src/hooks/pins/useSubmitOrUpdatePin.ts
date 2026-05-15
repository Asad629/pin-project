import { useState } from "react";
import { toast } from "sonner-native";
import { DEFAULT_TIMEZONE } from "src/constants";
import { mixpanel } from "src/mixpanel";
import { useNewPinActions, useNewPinState, useUserProfile } from "src/stores";

import useCreatePin from "./useCreatePin";
import usePinDetails from "./usePinDetails";

interface PinLocationParams {
  coordinates: {
    latitude: number;
    longitude: number;
  } | null;
  levelId: string;
  mappedinLocationId?: string;
  equipmentId?: string | null;
  updateScope?: "this_instance" | "this_and_future";
}

const useSubmitOrUpdatePin = (router: any, pinId: string | null = null) => {
  const { createPin } = useCreatePin();
  const userProfile = useUserProfile();
  const newPinState = useNewPinState();
  const { resetPinState } = useNewPinActions();
  const { updatePin: updatePinMutation } = usePinDetails(pinId);

  const {
    assignee,
    isPrivate,
    isHighPriority,
    dueDateTime,
    title,
    description,
    media,
    equipmentId,
    inventoryId,
    projectId,
    checklistItems,
    recurrence,
    followers,
    tags,
    group,
    aiAssisted,
    aiModel,
  } = newPinState;

  const [isLoading, setIsLoading] = useState<boolean>(false);

  const submitPin = async ({
    coordinates,
    levelId,
    mappedinLocationId,
    equipmentId: overrideEquipmentId,
  }: PinLocationParams): Promise<void> => {
    setIsLoading(true);
    try {
      if (!assignee) {
        throw new Error("No assignee selected");
      }

      let departmentId: string | null;
      let assigneeId: string | null;

      if (assignee.department) {
        departmentId = assignee.department.id;
        assigneeId = null;
      } else if (assignee.user) {
        departmentId = assignee.assignedToDepartment.id;
        assigneeId = assignee.user.id;
      } else {
        throw new Error("Invalid assignee configuration");
      }

      const validCoordinates =
        coordinates &&
        (coordinates.latitude !== 0 || coordinates.longitude !== 0)
          ? `${coordinates.latitude},${coordinates.longitude}`
          : null;

      const value = {
        urgent: isHighPriority,
        title,
        description,
        coordinates: validCoordinates,
        levelId,
        mappedinLocationId,
        departmentId,
        mediaIds: media.map((m) => m.id),
        reportedById: userProfile.id,
        dueDateTime: dueDateTime?.datetime ?? null,
        assigneeId,
        isPrivate,
        equipmentId:
          overrideEquipmentId !== undefined
            ? overrideEquipmentId
            : equipmentId || null,
        inventoryId: inventoryId || null,
        projectId: projectId || null,
        checklistItems:
          checklistItems.length > 0
            ? checklistItems.map((item) => item.text).filter(Boolean)
            : undefined,
        recurrenceConfig:
          recurrence.enabled && recurrence.firstOccurrenceDate
            ? {
                enabled: true,
                frequency: recurrence.frequency,
                time: recurrence.time,
                day: recurrence.day,
                firstOccurrenceDate: recurrence.firstOccurrenceDate,
                daysToComplete: recurrence.daysToComplete,
                hourlyStartTime: recurrence.hourlyStartTime,
                hourlyEndTime: recurrence.hourlyEndTime,
                timezone: recurrence.timezone || DEFAULT_TIMEZONE,
                endDateTime: recurrence.endDateTime,
              }
            : undefined,
        followerIds: followers.map((f) => f.id),
        tags: tags.join(","),
        groupId: group?.id || null,
        aiAssisted,
        aiModel: aiModel || undefined,
      };

      const response = await createPin(value);

      mixpanel.track("Pin Created", {
        recurring: !!value.recurrenceConfig,
        recurrence_frequency: value.recurrenceConfig?.frequency || null,
      });

      const result = response.data as
        | { type?: string; recurrenceId?: string; id?: string }
        | undefined;
      if (result?.type === "recurrence") {
        toast.success("Recurring pin created successfully", {
          action: {
            label: "View",
            onClick: () =>
              router.push(`/(protected)/series/${result.recurrenceId}`),
          },
        });
      } else {
        toast.success("Pin created successfully", {
          action: {
            label: "View",
            onClick: () => router.push(`/(protected)/pins/${result?.id}`),
          },
        });
      }

      resetPinState();

      if (value.projectId) {
        router.dismissTo(`/(protected)/projects/${value.projectId}`);
      } else {
        router.dismissTo("/(protected)/(tabs)/pins");
      }
    } catch (error: any) {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to create pin";
      toast.error(message);
      router.dismissTo("/(protected)/(tabs)/pins");
    } finally {
      setIsLoading(false);
    }
  };

  const updatePin = async ({
    coordinates,
    levelId,
    mappedinLocationId,
    updateScope,
  }: PinLocationParams): Promise<void> => {
    setIsLoading(true);
    try {
      const updateObject: any = {
        levelId,
        coordinates: coordinates
          ? `${coordinates.latitude},${coordinates.longitude}`
          : null,
        mappedinLocationId,
      };

      if (updateScope) {
        updateObject.updateScope = updateScope;
      }

      await updatePinMutation({
        pinId: pinId,
        updateObject,
      });

      router.dismissTo(`/(protected)/pins/${pinId}`);
    } catch (error) {
      console.log(error, "error submitPin ");
      toast.error("Failed to update pin");
    } finally {
      setIsLoading(false);
    }
  };

  return {
    isLoading,
    submitPin,
    updatePin,
  };
};

export default useSubmitOrUpdatePin;
