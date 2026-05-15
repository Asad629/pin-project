import { Feather } from "@expo/vector-icons";
import type { PinCompletion } from "@pin/contracts/entities";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { CollapsibleSection, UserAvatar } from "shared/components";
import { MediaGallery } from "shared/components/Images";
import { formatMonthAndDay, timeAgo } from "shared/utils";
import { getFullName } from "shared/utils/name";
import { formatTimeSpent } from "shared/utils/timeUtils";
import { useThemeColors } from "src/hooks/useThemeColors";

interface CompletionNotesProps {
  pinCompletion: PinCompletion | null;
}

const CompletionNotes = ({ pinCompletion }: CompletionNotesProps) => {
  const Colors = useThemeColors();

  if (!pinCompletion) {
    return null;
  }

  const hasCompletionImages =
    pinCompletion.media && pinCompletion.media.length > 0;

  return (
    <CollapsibleSection
      title="Completion Details"
      defaultCollapsed={false}
      backgroundColor={Colors.iconBg.green}
      borderColor={Colors.green.light}
      borderWidth={1}
    >
      <View style={styles.completionContainer}>
        <View style={styles.completionHeader}>
          <View style={styles.completionUser}>
            <UserAvatar user={pinCompletion.completedBy} />
            <View style={styles.completionUserInfo}>
              <Text
                style={[
                  styles.completionUserName,
                  { color: Colors.ui.textSecondary },
                ]}
              >
                {pinCompletion.completedBy
                  ? getFullName(pinCompletion.completedBy)
                  : "Unknown"}
              </Text>
              <Text
                style={[styles.completionDate, { color: Colors.ui.textMuted }]}
              >
                {pinCompletion.completedAt &&
                  timeAgo(pinCompletion.completedAt)}{" "}
                (
                {pinCompletion.completedAt &&
                  formatMonthAndDay(pinCompletion.completedAt)}
                )
              </Text>
            </View>
          </View>
        </View>

        {pinCompletion.noteContent && (
          <View
            style={[
              styles.completionNoteContent,
              {
                backgroundColor: Colors.ui.card,
                borderColor: Colors.green.light,
              },
            ]}
          >
            <Text
              style={[
                styles.completionNote,
                { color: Colors.ui.textSecondary },
              ]}
            >
              {pinCompletion.noteContent}
            </Text>
          </View>
        )}

        {pinCompletion.totalTimeMinutes && (
          <View
            style={[
              styles.timeSpentContainer,
              {
                backgroundColor: Colors.ui.card,
                borderColor: Colors.green.light,
              },
            ]}
          >
            <Feather name="clock" size={14} color={Colors.green.medium} />
            <Text
              style={[styles.timeSpentText, { color: Colors.green.medium }]}
            >
              Time to complete:{" "}
              {formatTimeSpent(pinCompletion.totalTimeMinutes)}
            </Text>
          </View>
        )}

        {hasCompletionImages && (
          <View style={styles.completionMediaContainer}>
            <MediaGallery
              mediaItems={pinCompletion.media || []}
              readOnly={true}
            />
          </View>
        )}
      </View>
    </CollapsibleSection>
  );
};

const styles = StyleSheet.create({
  completionContainer: {
    gap: 16,
  },
  completionHeader: {
    marginTop: 8,
    marginBottom: 6,
  },
  completionUser: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  completionUserInfo: {
    flex: 1,
    gap: 2,
  },
  completionUserName: {
    fontSize: 14,
    fontWeight: "500",
  },
  completionDate: {
    fontSize: 12,
  },
  completionNoteContent: {
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  completionNote: {
    fontSize: 13,
    lineHeight: 18,
  },
  timeSpentContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  timeSpentText: {
    fontSize: 13,
    fontWeight: "500",
  },
  completionMediaContainer: {
    marginTop: 4,
  },
});

export default CompletionNotes;
