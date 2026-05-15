import { Feather } from "@expo/vector-icons";
import type { Pin } from "@pin/contracts/entities";
import { Link } from "expo-router";
import React, { useState } from "react";
import {
  Linking,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import {
  CollapsibleSection,
  DepartmentIcon,
  DueDateBadge,
  UserAvatar,
} from "shared/components";
import Divider from "shared/components/ui/Divider";
import { formatDateAtTime, formatDueDate } from "shared/utils";
import { getFullName } from "shared/utils/name";
import TagInput from "src/features/create-pin/components/TagInput";
import { useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";

interface DetailsProps {
  pinDetails?: Pin | null;
  onOpenDueDatePicker?: () => void;
  handleUpdateTags?: (tags: string[]) => void;
}

const Details = ({
  pinDetails,
  onOpenDueDatePicker,
  handleUpdateTags,
}: DetailsProps) => {
  const Colors = useThemeColors();
  const [editingTags, setEditingTags] = useState(false);
  const [tags, setTags] = useState(
    pinDetails.tags ? pinDetails.tags.split(",") : [],
  );

  const handleEmailPress = async (email: string) => {
    try {
      const url = `mailto:${email}`;
      const canOpen = await Linking.canOpenURL(url);
      if (canOpen) await Linking.openURL(url);
    } catch (error) {
      console.log("Unable to open email URL:", error);
    }
  };

  const handleEditTags = () => {
    if (editingTags) {
      handleUpdateTags(tags);
    }
    setEditingTags(!editingTags);
  };

  return (
    <CollapsibleSection title="Details">
      <View style={styles.infoRowColumn}>
        {pinDetails.externalReporterEmail || pinDetails.externalReporterName ? (
          <>
            <View style={styles.reporterLabelRow}>
              <Text
                style={[
                  styles.infoLabel,
                  { color: Colors.ui.textMuted, marginBottom: 0 },
                ]}
              >
                Reporter
              </Text>
              <View
                style={[
                  styles.externalBadge,
                  { backgroundColor: Colors.ui.border },
                ]}
              >
                <Text
                  style={[
                    styles.externalBadgeText,
                    { color: Colors.ui.textMuted },
                  ]}
                >
                  External
                </Text>
              </View>
            </View>
            <View style={{ marginTop: 8 }}>
              {pinDetails.externalReporterName && (
                <Text style={[styles.text, { color: Colors.ui.textSecondary }]}>
                  {pinDetails.externalReporterName}
                </Text>
              )}
              {pinDetails.externalReporterEmail && (
                <TouchableOpacity
                  onPress={() =>
                    handleEmailPress(pinDetails.externalReporterEmail!)
                  }
                  style={styles.reporterEmailRow}
                >
                  <Feather name="mail" size={13} color={Colors.blue.medium} />
                  <Text
                    style={[styles.dateText, { color: Colors.blue.medium }]}
                  >
                    {pinDetails.externalReporterEmail}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          </>
        ) : (
          <Link
            href={{
              pathname: "/(protected)/user-info",
              params: {
                userId: pinDetails.reportedBy?.id,
              },
            }}
            asChild
            disabled={pinDetails.source !== "USER"}
          >
            <Pressable style={styles.infoRowWithChevron}>
              <View style={styles.infoRowContent}>
                <Text
                  style={[styles.infoLabel, { color: Colors.ui.textMuted }]}
                >
                  Reporter
                </Text>
                <View style={styles.infoContent}>
                  {pinDetails.source === "USER" && (
                    <UserAvatar user={pinDetails?.reportedBy} />
                  )}
                  <Text
                    style={[styles.text, { color: Colors.ui.textSecondary }]}
                  >
                    {pinDetails?.reportedBy
                      ? getFullName(pinDetails.reportedBy)
                      : (pinDetails.source ?? "reporter")}
                  </Text>
                </View>
              </View>
              {pinDetails.source === "USER" && (
                <Feather
                  name="chevron-right"
                  size={18}
                  color={Colors.ui.textMuted}
                />
              )}
            </Pressable>
          </Link>
        )}
      </View>

      <Divider />

      {pinDetails?.department && (
        <>
          <View style={styles.infoRowColumn}>
            <Text style={[styles.infoLabel, { color: Colors.ui.textMuted }]}>
              Team
            </Text>
            <View style={styles.infoContent}>
              <DepartmentIcon department={pinDetails.department} />
              <Text style={[styles.text, { color: Colors.ui.textSecondary }]}>
                {pinDetails.department.name}
              </Text>
            </View>
          </View>

          <Divider />
        </>
      )}

      <View style={styles.infoRowColumn}>
        <Pressable
          style={styles.infoRowWithChevron}
          onPress={() => {
            if (!pinDetails?.completion && onOpenDueDatePicker) {
              onOpenDueDatePicker();
              mixpanel.track("Due Date Picker Opened", {
                context: "pin_details",
              });
            }
          }}
          disabled={!!pinDetails?.completion}
        >
          <View style={styles.infoRowContent}>
            <Text style={[styles.infoLabel, { color: Colors.ui.textMuted }]}>
              Due
            </Text>
            <View style={styles.infoContent}>
              {(pinDetails?.dueDateTime || pinDetails?.completion) && (
                <Text
                  style={[styles.dateText, { color: Colors.ui.textSecondary }]}
                >
                  {formatDueDate(pinDetails?.dueDateTime) || "Not set"}
                </Text>
              )}
              <DueDateBadge
                dueDateTime={pinDetails?.dueDateTime}
                isCompleted={!!pinDetails?.completion}
                isCancelled={pinDetails?.status === "CANCELLED"}
              />
            </View>
          </View>
          {!pinDetails?.completion && (
            <Feather
              name="chevron-right"
              size={18}
              color={Colors.ui.textMuted}
            />
          )}
        </Pressable>
      </View>

      <Divider />

      <View style={styles.infoRowColumn}>
        <View style={styles.infoRowHeader}>
          <Text style={[styles.infoLabel, { color: Colors.ui.textMuted }]}>
            Tags
          </Text>
          <TouchableOpacity onPress={handleEditTags}>
            <Text style={[styles.editText, { color: Colors.blue.medium }]}>
              {editingTags ? "Done" : "Edit"}
            </Text>
          </TouchableOpacity>
        </View>
        <View style={styles.infoContent}>
          <TagInput
            tags={tags}
            setTags={setTags}
            disabledEditing={!editingTags}
            isEditMode={true}
          />
        </View>
      </View>

      <Divider />

      <View style={styles.infoRowColumn}>
        <Text style={[styles.infoLabel, { color: Colors.ui.textMuted }]}>
          Created
        </Text>
        <View style={styles.infoContent}>
          <Text style={[styles.dateText, { color: Colors.ui.textSecondary }]}>
            {formatDateAtTime(pinDetails?.createdAt)}
          </Text>
        </View>
      </View>
    </CollapsibleSection>
  );
};

export default Details;

const styles = StyleSheet.create({
  infoRowColumn: {
    paddingVertical: 16,
  },
  infoRowWithChevron: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  infoRowHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingRight: 8,
  },
  infoRowContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 14,
    fontWeight: "400",
    marginBottom: 8,
  },
  infoContent: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
  },
  text: {
    fontSize: 14,
    fontWeight: "500",
  },
  dateText: {
    fontSize: 12,
  },
  editText: {
    fontWeight: "500",
    fontSize: 14,
  },
  copyButton: {
    padding: 4,
  },
  reporterLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  externalBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  externalBadgeText: {
    fontSize: 11,
    fontWeight: "500",
  },
  reporterEmailRow: {
    marginTop: 4,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
});
