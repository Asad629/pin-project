import { Feather } from "@expo/vector-icons";
import React, { useRef } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useThemeColors } from "src/hooks/useThemeColors";
import { getDaysToCompleteFriendlyText } from "src/shared/recurringPins";
import type { RecurrenceSettings } from "src/stores/newPinStore";

interface RecurrenceScheduleFieldsProps {
  recurrence: RecurrenceSettings;
  setRecurrence: (updates: Partial<RecurrenceSettings>) => void;
  isDaysToCompleteEditing: boolean;
  setIsDaysToCompleteEditing: (editing: boolean) => void;
  maxDaysToComplete: number;
}

const RecurrenceScheduleFields = ({
  recurrence,
  setRecurrence,
  isDaysToCompleteEditing,
  setIsDaysToCompleteEditing,
  maxDaysToComplete,
}: RecurrenceScheduleFieldsProps) => {
  const Colors = useThemeColors();
  const daysToCompleteInputRef = useRef<TextInput>(null);
  const maxLength =
    maxDaysToComplete >= 100 ? 3 : maxDaysToComplete >= 10 ? 2 : 1;

  return (
    <View style={styles.scheduleField}>
      <Text style={[styles.scheduleLabel, { color: Colors.ui.textSecondary }]}>
        Days to complete (after creation)
      </Text>
      {isDaysToCompleteEditing ? (
        <TextInput
          ref={daysToCompleteInputRef}
          style={[
            styles.daysInput,
            {
              backgroundColor: Colors.ui.card,
              color: Colors.ui.textSecondary,
              borderColor: Colors.ui.border,
            },
          ]}
          value={recurrence.daysToComplete?.toString() || ""}
          onChangeText={(text) => {
            const num = parseInt(text, 10);
            if (text === "") {
              setRecurrence({ daysToComplete: undefined });
            } else if (!isNaN(num) && num >= 0 && num <= maxDaysToComplete) {
              setRecurrence({ daysToComplete: num });
            }
          }}
          onBlur={() => {
            if (recurrence.daysToComplete === undefined) {
              setRecurrence({ daysToComplete: 0 });
            }
            setIsDaysToCompleteEditing(false);
          }}
          keyboardType="number-pad"
          placeholder={`0-${maxDaysToComplete}`}
          placeholderTextColor={Colors.ui.textMuted}
          maxLength={maxLength}
          autoFocus
        />
      ) : (
        <TouchableOpacity
          style={[
            styles.selectBox,
            { borderColor: Colors.ui.border, backgroundColor: Colors.ui.card },
          ]}
          onPress={() => {
            setRecurrence({ daysToComplete: undefined });
            setIsDaysToCompleteEditing(true);
          }}
        >
          <Text
            style={[styles.selectBoxText, { color: Colors.ui.textSecondary }]}
          >
            {getDaysToCompleteFriendlyText(recurrence.daysToComplete)}
          </Text>
          <Feather name="edit-2" size={16} color={Colors.ui.textSecondary} />
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  scheduleField: {
    gap: 8,
  },
  scheduleLabel: {
    fontSize: 13,
    fontWeight: "500",
  },
  selectBox: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  selectBoxText: {
    fontSize: 14,
    fontWeight: "500",
  },
  daysInput: {
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 14,
    fontWeight: "500",
    borderWidth: 1,
  },
});

export default RecurrenceScheduleFields;
