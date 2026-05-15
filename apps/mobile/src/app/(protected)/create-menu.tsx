import { useNavigation, useRouter } from "expo-router";
import { useLayoutEffect } from "react";
import { StyleSheet, View } from "react-native";
import OptionCard from "shared/components/ui/OptionCard";
import { useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";
import { useHasPermission } from "src/stores";

export default function CreateMenuScreen() {
  const router = useRouter();
  const navigation = useNavigation();
  const Colors = useThemeColors();
  const canWritePins = useHasPermission("pins.write");
  const canWriteIncidents = useHasPermission("incidents.write");
  const canWriteEquipment = useHasPermission("equipment.write");
  const canWriteInventory = useHasPermission("inventory.write");

  useLayoutEffect(() => {
    navigation.setOptions({
      headerStyle: { backgroundColor: Colors.ui.background },
    });
  }, [navigation, Colors]);

  const handlePinPress = () => {
    mixpanel.track("Create Menu Option Selected", { option: "new_pin" });
    router.replace("/(protected)/pins/new");
  };

  const handleRecurringSeriesPress = () => {
    mixpanel.track("Create Menu Option Selected", {
      option: "new_recurring_series",
    });
    router.replace("/(protected)/series/new");
  };

  const handleIncidentPress = () => {
    mixpanel.track("Create Menu Option Selected", { option: "new_incident" });
    router.replace("/(protected)/incidents/new");
  };

  const handleEquipmentPress = () => {
    mixpanel.track("Create Menu Option Selected", { option: "new_equipment" });
    router.replace("/(protected)/equipment/new");
  };

  const handleInventoryPress = () => {
    mixpanel.track("Create Menu Option Selected", { option: "new_inventory" });
    router.replace("/(protected)/inventory/new");
  };

  const handleProjectPress = () => {
    mixpanel.track("Create Menu Option Selected", { option: "new_project" });
    router.replace("/(protected)/projects/new");
  };

  return (
    <View style={[styles.container, { backgroundColor: Colors.ui.background }]}>
      {canWritePins && (
        <OptionCard
          icon="map-pin"
          iconColor={Colors.blue.medium}
          iconBackgroundColor={Colors.iconBg.blue}
          title="Pin"
          description="Create a pin or task"
          onPress={handlePinPress}
        />
      )}
      {canWritePins && (
        <OptionCard
          icon="repeat"
          iconColor={Colors.purple.medium}
          iconBackgroundColor={Colors.iconBg.purple}
          title="Recurring Pin"
          description="Set up a recurring pin on a schedule"
          onPress={handleRecurringSeriesPress}
        />
      )}
      {canWriteIncidents && (
        <OptionCard
          icon="shield-half-full"
          iconLibrary="material-community"
          iconColor={Colors.red.medium}
          iconBackgroundColor={Colors.iconBg.red}
          title="Incident"
          description="Report a security, safety, or medical incident"
          onPress={handleIncidentPress}
        />
      )}
      {canWriteEquipment && (
        <OptionCard
          icon="tool"
          iconColor={Colors.orange.medium}
          iconBackgroundColor={Colors.iconBg.orange}
          title="Equipment"
          description="Add equipment to track and manage"
          onPress={handleEquipmentPress}
        />
      )}
      {canWriteInventory && (
        <OptionCard
          icon="box"
          iconColor={Colors.green.medium}
          iconBackgroundColor={Colors.iconBg.green}
          title="Inventory"
          description="Add inventory to track and manage"
          onPress={handleInventoryPress}
        />
      )}
      <OptionCard
        icon="folder"
        iconColor={Colors.ui.textSecondary}
        iconBackgroundColor={Colors.iconBg.gray}
        title="Project"
        description="Group and track related pins"
        onPress={handleProjectPress}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
    gap: 12,
  },
});
