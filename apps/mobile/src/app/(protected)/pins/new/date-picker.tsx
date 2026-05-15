import { useLocalSearchParams, useNavigation, useRouter } from "expo-router";
import React, { useEffect } from "react";
import { DueDatePicker } from "shared/components";
import { mixpanel } from "src/mixpanel";
import { useNewPinActions, useNewPinState, useRecurrence } from "src/stores";

type DatePickerType = "dueDate" | "firstOccurrence";

const DatePickerScreen = () => {
  const router = useRouter();
  const navigation = useNavigation();
  const params = useLocalSearchParams<{ type: DatePickerType }>();
  const { setPinDueDateTime, setRecurrence } = useNewPinActions();
  const { dueDateTime } = useNewPinState();
  const recurrence = useRecurrence();

  useEffect(() => {
    const titles = {
      dueDate: "Due Date",
      firstOccurrence: "First Occurrence",
    };
    navigation.setOptions({
      title: titles[params.type as DatePickerType] || "Select Date",
    });
  }, [params.type, navigation]);

  const config = {
    dueDate: {
      initialDate: dueDateTime?.datetime,
      confirmText: "Set due date",
      removeText: "Remove due date",
      analyticsEvent: "Pin Due Date",
      onConfirm: (date: string) => setPinDueDateTime({ datetime: date }),
      onRemove: () => setPinDueDateTime(null),
    },
    firstOccurrence: {
      initialDate: recurrence.firstOccurrenceDate ?? undefined,
      confirmText: "Set first occurrence",
      removeText: "Remove date",
      analyticsEvent: "First Occurrence Date",
      onConfirm: (date: string) => setRecurrence({ firstOccurrenceDate: date }),
      onRemove: () => setRecurrence({ firstOccurrenceDate: null }),
    },
  }[params.type as DatePickerType];

  const handleConfirm = async (date: string) => {
    config.onConfirm(date);
    mixpanel.track(`${config.analyticsEvent} Selected`, { context: "new_pin" });
    router.back();
  };

  const handleRemove = async () => {
    config.onRemove();
    mixpanel.track(`${config.analyticsEvent} Removed`, { context: "new_pin" });
    router.back();
  };

  return (
    <DueDatePicker
      initialDate={config.initialDate}
      onConfirm={handleConfirm}
      onRemove={handleRemove}
      showRemoveButton={params.type === "dueDate" && !!config.initialDate}
      confirmText={config.confirmText}
      removeText={config.removeText}
    />
  );
};

export default DatePickerScreen;
