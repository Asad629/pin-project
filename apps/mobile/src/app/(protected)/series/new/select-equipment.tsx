import type { Equipment } from "@pin/contracts/entities";
import NewPinEquipmentSelector from "src/features/create-pin/components/NewPinEquipmentSelector";
import {
  useNewSeriesActions,
  useNewSeriesState,
} from "src/stores/newSeriesStore";

export default function SeriesSelectEquipmentScreen() {
  const state = useNewSeriesState();
  const actions = useNewSeriesActions();

  return (
    <NewPinEquipmentSelector
      onEquipmentSelected={(equipment: Equipment) => {
        actions.setEquipment(equipment);
        if (equipment.locationId && equipment.location) {
          actions.setLocation({
            coordinates: equipment.coordinates || "",
            locationName: equipment.location.name || null,
            mappedinLocationId: equipment.location.mappedinLocationId || null,
            levelId: equipment.levelId || null,
          });
        }
      }}
      selectedEquipmentId={state.equipmentId || undefined}
    />
  );
}
