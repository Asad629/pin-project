import DateTimePicker from "@react-native-community/datetimepicker";
import dayjs from "dayjs";
import React, { useState } from "react";
import { Platform, ScrollView, StyleSheet, View } from "react-native";
import { ErrorAlert } from "shared/components/alerts";
import { PrimaryButton, SecondaryButton } from "shared/components/buttons";
import { useIsDarkMode, useThemeColors } from "src/hooks/useThemeColors";

interface DueDatePickerProps {
  initialDate?: string | null;
  onConfirm: (date: string) => Promise<void>;
  onRemove?: () => Promise<void>;
  showRemoveButton?: boolean;
  confirmText?: string;
  removeText?: string;
}

const roundToNextQuarterHour = (date: Date): Date => {
  const d = new Date(date);
  const minutes = d.getMinutes();
  const remainder = minutes % 15;
  if (remainder !== 0) {
    d.setMinutes(minutes + (15 - remainder), 0, 0);
  } else {
    d.setSeconds(0, 0);
  }
  return d;
};

const DueDatePicker = ({
  initialDate,
  onConfirm,
  onRemove,
  showRemoveButton = false,
  confirmText = "Confirm",
  removeText = "Remove due date",
}: DueDatePickerProps) => {
  const Colors = useThemeColors();
  const isDark = useIsDarkMode();
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingRemove, setIsLoadingRemove] = useState(false);

  const getInitialDate = () => {
    if (initialDate) {
      return new Date(initialDate);
    }
    return roundToNextQuarterHour(new Date());
  };

  const [selectedDate, setSelectedDate] = useState<Date>(getInitialDate());
  const [androidPickerStage, setAndroidPickerStage] = useState<
    "date" | "time" | null
  >(Platform.OS === "android" ? "date" : null);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const handleDateChange = (_event: any, newDate?: Date) => {
    if (newDate) {
      setSelectedDate(newDate);
    }
  };

  const getDateForSubmission = () => {
    return dayjs(selectedDate).second(0).millisecond(0).toISOString();
  };

  const confirmHandler = async () => {
    setIsLoading(true);
    try {
      await onConfirm(getDateForSubmission());
    } catch (error) {
      console.log("error", error);
      ErrorAlert.show("Failed to set due date. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const removeHandler = async () => {
    if (!onRemove) return;
    setIsLoadingRemove(true);
    try {
      await onRemove();
    } catch (error) {
      console.log("error", error);
      ErrorAlert.show("Failed to remove due date. Please try again.");
    } finally {
      setIsLoadingRemove(false);
    }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: Colors.ui.card }]}>
      <View style={styles.calendarContainer}>
        {Platform.OS === "ios" ? (
          <DateTimePicker
            value={selectedDate}
            mode="datetime"
            display="inline"
            onChange={handleDateChange}
            minimumDate={today}
            minuteInterval={15}
            themeVariant={isDark ? "dark" : "light"}
          />
        ) : null}

        {Platform.OS === "android" && androidPickerStage === "date" ? (
          <DateTimePicker
            value={selectedDate}
            mode="date"
            display="default"
            onChange={(event, newDate) => {
              if (event.type === "dismissed") {
                setAndroidPickerStage(null);
                return;
              }
              if (event.type === "set" && newDate) {
                setSelectedDate(newDate);
                setAndroidPickerStage("time");
              }
            }}
            minimumDate={today}
          />
        ) : null}

        {Platform.OS === "android" && androidPickerStage === "time" ? (
          <DateTimePicker
            value={selectedDate}
            mode="time"
            display="default"
            minuteInterval={15}
            onChange={(event, newDate) => {
              if (event.type === "dismissed") {
                setAndroidPickerStage(null);
                return;
              }
              if (event.type === "set" && newDate) {
                setSelectedDate(newDate);
                setAndroidPickerStage(null);
              }
            }}
          />
        ) : null}
      </View>
      <View style={styles.buttonContainer}>
        <PrimaryButton
          buttonText={confirmText}
          onButtonPress={confirmHandler}
          isLoading={isLoading}
          disabled={isLoading || isLoadingRemove}
        />

        {showRemoveButton && (
          <SecondaryButton
            buttonText={removeText}
            onButtonPress={removeHandler}
            isLoading={isLoadingRemove}
            disabled={isLoading || isLoadingRemove}
          />
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    flexGrow: 1,
  },
  calendarContainer: {
    marginBottom: 16,
    borderRadius: 10,
    overflow: "hidden",
  },
  buttonContainer: {
    gap: 12,
    marginTop: 24,
  },
});

export default DueDatePicker;
