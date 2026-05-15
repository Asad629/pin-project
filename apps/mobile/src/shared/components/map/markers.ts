import type { Department, Equipment, Inventory } from "@pin/contracts/entities";
import type { ColorPalette } from "shared/colors";
import CustomMarker from "./CustomMarker";
import EquipmentMarker from "./EquipmentMarker";
import IncidentMarker from "./IncidentMarker";
import InventoryMarker from "./InventoryMarker";

export type MarkerConfig =
  | { type: "pin"; department?: Department | null; showLabel?: boolean }
  | { type: "equipment"; equipment?: Equipment }
  | { type: "incident" }
  | { type: "inventory"; inventory?: Inventory };

export async function resolveMarkerHtml(
  marker: MarkerConfig,
  locationName: string,
  fetchSvg: (url: string | undefined) => Promise<string | null>,
  colors: ColorPalette,
): Promise<string> {
  switch (marker.type) {
    case "incident":
      return IncidentMarker(colors);
    case "inventory":
      return InventoryMarker();
    case "equipment": {
      if (marker.equipment) {
        const svgContent =
          (await fetchSvg(marker.equipment.equipmentType?.icon)) ?? "";
        return EquipmentMarker(marker.equipment, svgContent);
      }
      return EquipmentMarker();
    }
    case "pin": {
      const department = marker.department ?? null;
      const svgContent = department?.icon
        ? ((await fetchSvg(department.icon)) ?? "")
        : "";
      const showLabel = marker.showLabel ?? true;
      return CustomMarker(
        department,
        svgContent,
        showLabel ? locationName : "",
        false,
        colors,
      );
    }
  }
}
