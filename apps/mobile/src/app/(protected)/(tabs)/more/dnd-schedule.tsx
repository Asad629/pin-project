import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import useUserServices from "hooks/users/useUserServices";
import { useEffect, useRef, useState } from "react";
import {
  LayoutAnimation,
  Platform,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  UIManager,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  ALL_DAYS,
  DND_DEFAULT_END,
  DND_DEFAULT_START,
  formatTime12h,
  getDaySummary,
} from "shared/utils/dndUtils";
import { useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";

if (
  Platform.OS === "android" &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const DAY_LABELS = ["S", "M", "T", "W", "T", "F", "S"];

function timeToDate(hhMm: string): Date {
  const [h, m] = hhMm.split(":").map(Number);
  const d = new Date();
  d.setHours(h, m, 0, 0);
  return d;
}

function dateToHHmm(date: Date): string {
  const h = date.getHours().toString().padStart(2, "0");
  const m = date.getMinutes().toString().padStart(2, "0");
  return `${h}:${m}`;
}

export default function DndScheduleScreen() {
  const Colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const { user, updateUserAsync } = useUserServices();
  const [androidPickerField, setAndroidPickerField] = useState<
    "start" | "end" | null
  >(null);
  const lastSavedStart = useRef<string | null>(null);
  const lastSavedEnd = useRef<string | null>(null);

  const dnd = user?.doNotDisturb ?? false;
  const scheduleEnabled = user?.dndScheduleEnabled ?? false;
  const startTime = user?.dndScheduleStart ?? DND_DEFAULT_START;
  const endTime = user?.dndScheduleEnd ?? DND_DEFAULT_END;
  const days = user?.dndScheduleDays ?? [];

  useEffect(() => {
    mixpanel.track("Page Viewed", { page: "DND Schedule" });
  }, []);

  useEffect(() => {
    lastSavedStart.current = startTime;
    lastSavedEnd.current = endTime;
  }, [startTime, endTime]);

  const save = (patch: Record<string, unknown>) => {
    updateUserAsync(patch as any);
  };

  const handleToggleDnd = (value: boolean) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    if (!value && scheduleEnabled) {
      save({ doNotDisturb: false, dndScheduleEnabled: false });
    } else {
      save({ doNotDisturb: value });
    }
    mixpanel.track("Do Not Disturb Toggled", { enabled: value });
  };

  const handleToggleSchedule = (value: boolean) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    if (value) {
      const newStart = startTime || DND_DEFAULT_START;
      const newEnd = endTime || DND_DEFAULT_END;
      const newDays = days.length > 0 ? days : ALL_DAYS;
      save({
        dndScheduleEnabled: true,
        dndScheduleStart: newStart,
        dndScheduleEnd: newEnd,
        dndScheduleDays: newDays,
      });
    } else {
      save({ dndScheduleEnabled: false });
    }
  };

  const toggleDay = (day: number) => {
    if (days.includes(day) && days.length === 1) return;
    const next = days.includes(day)
      ? days.filter((d) => d !== day)
      : [...days, day];
    save({ dndScheduleDays: next });
  };

  const handleStartChange = (_event: any, date?: Date) => {
    if (Platform.OS === "android") setAndroidPickerField(null);
    if (!date) return;
    const hhmm = dateToHHmm(date);
    if (hhmm !== lastSavedStart.current) {
      lastSavedStart.current = hhmm;
      save({ dndScheduleStart: hhmm });
    }
  };

  const handleEndChange = (_event: any, date?: Date) => {
    if (Platform.OS === "android") setAndroidPickerField(null);
    if (!date) return;
    const hhmm = dateToHHmm(date);
    if (hhmm !== lastSavedEnd.current) {
      lastSavedEnd.current = hhmm;
      save({ dndScheduleEnd: hhmm });
    }
  };

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: Colors.ui.background,
          paddingTop: 20,
          paddingBottom: insets.bottom + 20,
        },
      ]}
    >
      <View style={[styles.card, { backgroundColor: Colors.ui.card }]}>
        <View style={styles.row}>
          <View style={styles.rowLeft}>
            <Ionicons
              name={dnd ? "moon" : "moon-outline"}
              size={22}
              color={dnd ? Colors.purple.medium : Colors.ui.text}
            />
            <Text style={[styles.rowLabel, { color: Colors.ui.text }]}>
              Do Not Disturb
            </Text>
          </View>
          <Switch
            value={dnd}
            onValueChange={handleToggleDnd}
            trackColor={{ false: Colors.ui.border, true: Colors.purple.medium }}
            thumbColor={Colors.ui.card}
            ios_backgroundColor={Colors.ui.border}
          />
        </View>
        <Text style={[styles.helperText, { color: Colors.ui.textSecondary }]}>
          Silence all notifications
        </Text>
      </View>

      {dnd && (
        <View style={[styles.card, { backgroundColor: Colors.ui.card }]}>
          <View style={styles.row}>
            <Text style={[styles.rowLabel, { color: Colors.ui.text }]}>
              Schedule
            </Text>
            <Switch
              value={scheduleEnabled}
              onValueChange={handleToggleSchedule}
              trackColor={{
                false: Colors.ui.border,
                true: Colors.purple.medium,
              }}
              thumbColor={Colors.ui.card}
              ios_backgroundColor={Colors.ui.border}
            />
          </View>
        </View>
      )}

      {dnd && scheduleEnabled && (
        <View style={[styles.card, { backgroundColor: Colors.ui.card }]}>
          <View style={styles.timeRow}>
            <Text style={[styles.timeLabel, { color: Colors.ui.text }]}>
              From
            </Text>
            {Platform.OS === "ios" ? (
              <DateTimePicker
                value={timeToDate(startTime)}
                mode="time"
                display="compact"
                onChange={handleStartChange}
                accentColor={Colors.purple.medium}
              />
            ) : (
              <TouchableOpacity
                style={[styles.timePill, { backgroundColor: Colors.ui.border }]}
                onPress={() => setAndroidPickerField("start")}
                activeOpacity={0.7}
              >
                <Text style={[styles.timePillText, { color: Colors.ui.text }]}>
                  {formatTime12h(startTime)}
                </Text>
              </TouchableOpacity>
            )}
          </View>

          <View
            style={[styles.separator, { backgroundColor: Colors.ui.separator }]}
          />

          <View style={styles.timeRow}>
            <Text style={[styles.timeLabel, { color: Colors.ui.text }]}>
              To
            </Text>
            {Platform.OS === "ios" ? (
              <DateTimePicker
                value={timeToDate(endTime)}
                mode="time"
                display="compact"
                onChange={handleEndChange}
                accentColor={Colors.purple.medium}
              />
            ) : (
              <TouchableOpacity
                style={[styles.timePill, { backgroundColor: Colors.ui.border }]}
                onPress={() => setAndroidPickerField("end")}
                activeOpacity={0.7}
              >
                <Text style={[styles.timePillText, { color: Colors.ui.text }]}>
                  {formatTime12h(endTime)}
                </Text>
              </TouchableOpacity>
            )}
          </View>

          <View
            style={[styles.separator, { backgroundColor: Colors.ui.separator }]}
          />

          <View style={styles.daysContainer}>
            {DAY_LABELS.map((label, index) => {
              const selected = days.includes(index);
              return (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.dayCircle,
                    { backgroundColor: Colors.ui.border },
                    selected && { backgroundColor: Colors.purple.medium },
                  ]}
                  onPress={() => toggleDay(index)}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.dayText,
                      { color: Colors.ui.textSecondary },
                      selected && styles.dayTextSelected,
                    ]}
                  >
                    {label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
          {days.length > 0 && (
            <Text
              style={[styles.daySummary, { color: Colors.ui.textSecondary }]}
            >
              {getDaySummary(days)}
            </Text>
          )}
        </View>
      )}

      {Platform.OS === "android" && androidPickerField === "start" && (
        <DateTimePicker
          value={timeToDate(startTime)}
          mode="time"
          display="spinner"
          onChange={handleStartChange}
        />
      )}
      {Platform.OS === "android" && androidPickerField === "end" && (
        <DateTimePicker
          value={timeToDate(endTime)}
          mode="time"
          display="spinner"
          onChange={handleEndChange}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  card: {
    borderRadius: 12,
    marginHorizontal: 20,
    marginBottom: 16,
    overflow: "hidden",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    paddingHorizontal: 16,
    minHeight: 44,
  },
  rowLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  rowLabel: {
    fontSize: 17,
    fontWeight: "400",
  },
  helperText: {
    fontSize: 13,
    paddingHorizontal: 16,
    paddingBottom: 12,
    marginTop: -4,
  },
  timeRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 10,
    paddingHorizontal: 16,
    minHeight: 48,
  },
  timeLabel: {
    fontSize: 17,
  },
  timePill: {
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  timePillText: {
    fontSize: 17,
    fontWeight: "600",
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    marginLeft: 16,
  },
  daysContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  dayCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
  },
  dayText: {
    fontSize: 15,
    fontWeight: "600",
  },
  dayTextSelected: {
    color: "white",
  },
  daySummary: {
    fontSize: 14,
    paddingHorizontal: 16,
    paddingBottom: 14,
    marginLeft: 2,
  },
});
