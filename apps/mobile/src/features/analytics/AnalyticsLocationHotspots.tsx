import type { LocationHotspot } from "@pin/contracts/analytics";
import React from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import CollapsibleSection from "shared/components/ui/CollapsibleSection";
import Divider from "shared/components/ui/Divider";
import { useThemeColors } from "src/hooks/useThemeColors";

interface AnalyticsLocationHotspotsProps {
  locationHotspots: LocationHotspot[];
}

interface HotspotRowProps {
  hotspot: LocationHotspot;
}

const HotspotRow = ({ hotspot }: HotspotRowProps) => {
  const Colors = useThemeColors();

  return (
    <View style={styles.hotspotRow}>
      <View style={styles.locationInfo}>
        <Text
          style={[styles.locationName, { color: Colors.ui.text }]}
          numberOfLines={2}
        >
          {hotspot.location}
        </Text>
        <View style={styles.progressContainer}>
          <View
            style={[
              styles.progressBarBackground,
              { backgroundColor: Colors.ui.separator },
            ]}
          >
            <View
              style={[
                styles.progressBarFill,
                {
                  width: `${hotspot.percentageOfTotal}%`,
                  backgroundColor: Colors.blue.medium,
                },
              ]}
            />
          </View>
          <Text style={[styles.pinCount, { color: Colors.ui.textSecondary }]}>
            {hotspot.pinCount} {hotspot.pinCount === 1 ? "pin" : "pins"}
          </Text>
        </View>
      </View>

      <View style={styles.percentageContainer}>
        <Text style={[styles.percentage, { color: Colors.ui.text }]}>
          {hotspot.percentageOfTotal}%
        </Text>
        <Text style={[styles.ofTotal, { color: Colors.ui.textSecondary }]}>
          of total
        </Text>
      </View>
    </View>
  );
};

const AnalyticsLocationHotspots = ({
  locationHotspots,
}: AnalyticsLocationHotspotsProps) => {
  const displayedHotspots = locationHotspots.slice(0, 10);

  const renderItem = ({ item }: { item: LocationHotspot }) => (
    <HotspotRow hotspot={item} />
  );

  const keyExtractor = (item: LocationHotspot) => item.location;

  return (
    <CollapsibleSection title="Top 10 Location Hotspots">
      <FlatList
        data={displayedHotspots}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        ItemSeparatorComponent={Divider}
        scrollEnabled={false}
      />
    </CollapsibleSection>
  );
};

const styles = StyleSheet.create({
  hotspotRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
  },
  locationInfo: {
    flex: 1,
  },
  locationName: {
    fontSize: 12,
    fontWeight: "400",
    marginBottom: 6,
  },
  progressContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  progressBarBackground: {
    width: 80,
    height: 6,
    borderRadius: 3,
    overflow: "hidden",
  },
  progressBarFill: {
    height: "100%",
    borderRadius: 3,
  },
  pinCount: {
    fontSize: 12,
    fontWeight: "400",
  },
  percentageContainer: {
    alignItems: "flex-end",
  },
  percentage: {
    fontSize: 13,
    fontWeight: "500",
  },
  ofTotal: {
    fontSize: 11,
    fontWeight: "400",
    marginTop: 2,
  },
});

export default AnalyticsLocationHotspots;
