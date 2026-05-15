import type { LocationData } from "@pin/contracts/entities";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { CollapsibleSection } from "shared/components";
import Divider from "shared/components/ui/Divider";
import { useThemeColors } from "src/hooks/useThemeColors";
import { useLevels } from "src/stores/tenantStore";
import { getLevelNames } from "src/utils/levels";

interface LocationDetailsProps {
  data: LocationData;
}

export default function LocationDetails({ data }: LocationDetailsProps) {
  const Colors = useThemeColors();
  const levels = useLevels();
  const levelNames =
    data?.levelIds && data.levelIds.length > 0
      ? getLevelNames(data.levelIds, levels)
      : [];

  return (
    <CollapsibleSection title="Details">
      <View style={styles.infoRowColumn}>
        <Text style={[styles.infoLabel, { color: Colors.ui.textMuted }]}>
          Building
        </Text>
        <Text
          selectable={true}
          style={[styles.text, { color: Colors.ui.textSecondary }]}
        >
          {data?.building || "N/A"}
        </Text>
      </View>
      <Divider />

      <View style={styles.infoRowColumn}>
        <Text style={[styles.infoLabel, { color: Colors.ui.textMuted }]}>
          Location ID
        </Text>
        <Text
          selectable={true}
          style={[styles.text, { color: Colors.ui.textSecondary }]}
        >
          {data?.id || "N/A"}
        </Text>
      </View>
      <Divider />

      <View style={styles.infoRowColumn}>
        <Text style={[styles.infoLabel, { color: Colors.ui.textMuted }]}>
          Mappedin ID
        </Text>
        <Text
          selectable={true}
          style={[styles.text, { color: Colors.ui.textSecondary }]}
        >
          {data?.mappedinLocationId || "N/A"}
        </Text>
      </View>
      <Divider />

      <View style={styles.infoRowColumn}>
        <Text style={[styles.infoLabel, { color: Colors.ui.textMuted }]}>
          Levels
        </Text>
        {levelNames.length > 0 ? (
          <View style={styles.tagsContainer}>
            {levelNames.map((level, index) => (
              <View
                key={index}
                style={[styles.tag, { backgroundColor: Colors.ui.separator }]}
              >
                <Text
                  style={[styles.tagText, { color: Colors.ui.textSecondary }]}
                >
                  {level}
                </Text>
              </View>
            ))}
          </View>
        ) : (
          <Text style={[styles.text, { color: Colors.ui.textSecondary }]}>
            N/A
          </Text>
        )}
      </View>
      <Divider />

      <View style={styles.infoRowColumn}>
        <Text style={[styles.infoLabel, { color: Colors.ui.textMuted }]}>
          Tags
        </Text>
        {data?.tags && data.tags.length > 0 ? (
          <View style={styles.tagsContainer}>
            {data.tags.map((tag, index) => (
              <View
                key={index}
                style={[styles.tag, { backgroundColor: Colors.ui.separator }]}
              >
                <Text
                  style={[styles.tagText, { color: Colors.ui.textSecondary }]}
                >
                  {tag}
                </Text>
              </View>
            ))}
          </View>
        ) : (
          <Text style={[styles.text, { color: Colors.ui.textSecondary }]}>
            No tags
          </Text>
        )}
      </View>
      <Divider />

      <View style={styles.infoRowColumn}>
        <Text style={[styles.infoLabel, { color: Colors.ui.textMuted }]}>
          Created
        </Text>
        <Text
          selectable={true}
          style={[styles.text, { color: Colors.ui.textSecondary }]}
        >
          {data?.createdAt ? new Date(data.createdAt).toLocaleString() : "N/A"}
        </Text>
      </View>
      <Divider />

      <View style={styles.infoRowColumn}>
        <Text style={[styles.infoLabel, { color: Colors.ui.textMuted }]}>
          Updated
        </Text>
        <Text
          selectable={true}
          style={[styles.text, { color: Colors.ui.textSecondary }]}
        >
          {data?.updatedAt ? new Date(data.updatedAt).toLocaleString() : "N/A"}
        </Text>
      </View>
    </CollapsibleSection>
  );
}

const styles = StyleSheet.create({
  infoRowColumn: {
    paddingVertical: 16,
  },
  infoLabel: {
    fontSize: 14,
    fontWeight: "400",
    marginBottom: 8,
  },
  text: {
    fontSize: 14,
    fontWeight: "500",
  },
  tagsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  tag: {
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  tagText: {
    fontSize: 13,
    fontWeight: "500",
  },
});
