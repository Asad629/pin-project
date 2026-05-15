import type { Pin } from "@pin/contracts/entities";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import {
  CollapsibleSection,
  DepartmentIcon,
  UserAvatar,
} from "shared/components";
import Divider from "shared/components/ui/Divider";
import { formatDateAtTime } from "shared/utils";
import { getFullName } from "shared/utils/name";
import { useThemeColors } from "src/hooks/useThemeColors";

interface DetailsSectionProps {
  pinDetails: Pin | null | undefined;
}

const DetailsSection = ({ pinDetails }: DetailsSectionProps) => {
  const Colors = useThemeColors();

  if (!pinDetails) return null;

  return (
    <CollapsibleSection
      title="Details"
      titleStyle={{ ...styles.collapsibleTitle, color: Colors.ui.text }}
      containerStyle={{
        ...styles.cardBorder,
        borderColor: Colors.ui.separator,
      }}
      defaultCollapsed={false}
    >
      {pinDetails.reportedBy && (
        <>
          <View style={styles.detailRow}>
            <Text
              style={[styles.detailLabel, { color: Colors.ui.textSecondary }]}
            >
              Reporter
            </Text>
            <View style={styles.detailContent}>
              <UserAvatar user={pinDetails.reportedBy} />
              <Text style={[styles.detailText, { color: Colors.ui.text }]}>
                {getFullName(pinDetails.reportedBy)}
              </Text>
            </View>
          </View>

          <Divider />
        </>
      )}

      <View style={styles.detailRow}>
        <Text style={[styles.detailLabel, { color: Colors.ui.textSecondary }]}>
          Team
        </Text>
        <View style={styles.detailContent}>
          <DepartmentIcon department={pinDetails.department} />
          <Text style={[styles.detailText, { color: Colors.ui.text }]}>
            {pinDetails.department?.name || "Unknown"}
          </Text>
        </View>
      </View>

      <Divider />

      <View style={styles.detailRow}>
        <Text style={[styles.detailLabel, { color: Colors.ui.textSecondary }]}>
          Created
        </Text>
        <View style={styles.detailContent}>
          <Text
            style={[styles.detailDateText, { color: Colors.ui.textSecondary }]}
          >
            {formatDateAtTime(pinDetails.createdAt)}
          </Text>
        </View>
      </View>
    </CollapsibleSection>
  );
};

const styles = StyleSheet.create({
  cardBorder: {
    borderWidth: 1,
  },
  collapsibleTitle: {
    fontWeight: "400",
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    gap: 12,
  },
  detailLabel: {
    fontSize: 14,
    width: 80,
  },
  detailContent: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  detailText: {
    fontSize: 14,
  },
  detailDateText: {
    fontSize: 14,
  },
});

export default DetailsSection;
