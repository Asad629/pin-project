import type { Department } from "@pin/contracts/entities";
import React from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import DepartmentIcon from "shared/components/Departments/DepartmentIcon";
import Divider from "shared/components/ui/Divider";
import { useThemeColors } from "src/hooks/useThemeColors";

interface TeamsListProps {
  teams: Department[];
  emptyText?: string;
  scrollable?: boolean;
}

const TeamsList = ({
  teams,
  emptyText = "No teams found",
  scrollable = true,
}: TeamsListProps) => {
  const Colors = useThemeColors();

  const renderTeamItem = (item: Department) => (
    <View style={styles.departmentItem}>
      <View style={styles.departmentInfo}>
        <DepartmentIcon department={item} />
        <View style={styles.departmentDetails}>
          <Text style={[styles.departmentName, { color: Colors.ui.text }]}>
            {item.name}
          </Text>
        </View>
      </View>
    </View>
  );

  const EmptyComponent = (
    <View style={styles.emptyContainer}>
      <Text style={[styles.emptyText, { color: Colors.ui.textMuted }]}>
        {emptyText}
      </Text>
    </View>
  );

  if (!scrollable) {
    if (teams.length === 0) {
      return EmptyComponent;
    }

    return (
      <View style={[styles.container, { backgroundColor: Colors.ui.card }]}>
        {teams.map((item, index) => (
          <React.Fragment key={item.id.toString()}>
            {renderTeamItem(item)}
            {index < teams.length - 1 && <Divider />}
          </React.Fragment>
        ))}
      </View>
    );
  }

  return (
    <FlatList
      contentInsetAdjustmentBehavior="automatic"
      style={[styles.container, { backgroundColor: Colors.ui.card }]}
      data={teams}
      renderItem={({ item }) => renderTeamItem(item)}
      keyExtractor={(item) => item.id.toString()}
      ItemSeparatorComponent={() => <Divider />}
      ListEmptyComponent={EmptyComponent}
    />
  );
};

const styles = StyleSheet.create({
  container: {},
  departmentItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  departmentInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  departmentDetails: {
    flex: 1,
    marginLeft: 12,
  },
  departmentName: {
    fontSize: 14,
  },
  emptyContainer: {
    paddingVertical: 40,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 16,
    textAlign: "center",
  },
});

export default TeamsList;
