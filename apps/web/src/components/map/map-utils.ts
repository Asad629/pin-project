import Colors from "@/lib/colors";
import type {
  Department,
  EquipmentType,
  TenantLevel,
} from "@pin/contracts/entities";

export type MarkerConfig =
  | { type: "pin"; department?: Department | null }
  | { type: "equipment"; equipmentType?: EquipmentType | null }
  | { type: "incident" }
  | { type: "inventory" }
  | { type: "location" };

export function createInventoryMarkerHtml(svgContent?: string | null): string {
  const markerColor = Colors.green.medium;

  const defaultBoxSvg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 15 15" fill="none">
      <path d="M0.5 3.49805L7.5 0.5L14.5 3.49805M0.5 3.49805L7.5 6.49609M0.5 3.49805V3.5M14.5 3.49805L7.5 6.49609M14.5 3.49805V11.5L7.5 14.5M14.5 3.49805L7.5 6.5V14.5M7.5 6.49609V14.5M7.5 6.49609L0.5 3.5M7.5 14.5L0.5 11.5V3.5" stroke="white" stroke-linejoin="round"/>
    </svg>
  `;

  let iconSvg = defaultBoxSvg;
  if (svgContent) {
    const hasExplicitSize =
      /<svg[^>]*\bwidth=/.test(svgContent) &&
      /<svg[^>]*\bheight=/.test(svgContent);
    const pathContent =
      svgContent
        .match(/<path[^>]*\/?>|<path[^>]*>[\s\S]*?<\/path>/g)
        ?.join("") || svgContent;

    iconSvg = hasExplicitSize
      ? svgContent
      : `<svg width="24" height="24" viewBox="0 0 384 512" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">${pathContent}</svg>`;
  }

  return `
    <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; cursor: pointer;">
      <div style="
        width: 28px;
        height: 28px;
        background-color: ${markerColor};
        border-radius: 8px;
        border: 2px solid white;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 2px 4px rgba(0,0,0,0.2);
      ">
        <div style="width: 16px; height: 16px; display: flex; align-items: center; justify-content: center;">
          ${iconSvg}
        </div>
      </div>
    </div>
  `;
}

export const DEFAULT_MARKER_COLOR = Colors.blue.medium;

export function getLevelsForMap(
  tenantLevels: TenantLevel[] | undefined,
): { id: string; name: string }[] {
  if (!tenantLevels || tenantLevels.length === 0) {
    return [];
  }
  return tenantLevels.map((level) => ({
    id: level.mappedinId,
    name: level.name,
  }));
}

export function getDefaultLevel(
  tenantLevels: TenantLevel[] | undefined,
): string {
  if (!tenantLevels || tenantLevels.length === 0) {
    return "";
  }
  const defaultLevel = tenantLevels.find((l) => l.isDefault);
  return defaultLevel?.mappedinId || tenantLevels[0].mappedinId;
}

export function incidentMarkerHtml(): string {
  return `<div style="display:flex;flex-direction:column;align-items:center;cursor:pointer"><svg width="32" height="32" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <clipPath id="leftHalf">
        <rect x="0" y="0" width="12" height="24"/>
      </clipPath>
      <clipPath id="rightHalf">
        <rect x="12" y="0" width="12" height="24"/>
      </clipPath>
    </defs>
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" fill="white" stroke="#ccc" stroke-width="0.5" clip-path="url(#leftHalf)"/>
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" fill="${Colors.red.medium}" clip-path="url(#rightHalf)"/>
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" fill="none" stroke="${Colors.red.medium}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
  </svg></div>`;
}

export function createMarkerHtml(
  department: Department | null | undefined,
  iconUrl: string | undefined,
): string {
  let iconContent: string;

  if (iconUrl) {
    iconContent = `<img src="${iconUrl}" alt="${
      department?.name || "icon"
    }" width="20" height="20" style="object-fit:contain;filter:brightness(0) invert(1);" />`;
  } else {
    const fallbackIcon = `<svg width="14" height="14" viewBox="0 0 384 512" fill="white" xmlns="http://www.w3.org/2000/svg"><path d="M384 192c0 87.4-117 243-168.3 307.2c-12.3 15.3-35.1 15.3-47.4 0C117 435 0 279.4 0 192C0 86 86 0 192 0s192 86 192 192z"/></svg>`;
    iconContent = fallbackIcon;
  }

  const markerColor = department?.color || DEFAULT_MARKER_COLOR;

  return `<div style="display:flex;flex-direction:column;align-items:center;cursor:pointer"><svg xmlns="http://www.w3.org/2000/svg" width="36" height="40" viewBox="0 0 40 46"><path fill-rule="evenodd" clip-rule="evenodd" d="M20 0C8.95431 0 0 8.95431 0 20C0 28.3657 5.13634 35.5318 12.4275 38.5167C12.6852 38.6222 12.9222 38.7742 13.1195 38.9707L18.5885 44.4189C19.3689 45.1964 20.6311 45.1964 21.4115 44.4189L26.8805 38.9707C27.0778 38.7742 27.3148 38.6222 27.5725 38.5167C34.8637 35.5318 40 28.3657 40 20C40 8.95431 31.0457 0 20 0Z" fill="white"/><circle cx="20" cy="20" r="17" fill="${markerColor}"/><foreignObject x="10" y="10" width="20" height="20"><div xmlns="http://www.w3.org/1999/xhtml" style="width:20px;height:20px;display:flex;align-items:center;justify-content:center">${iconContent}</div></foreignObject></svg></div>`;
}

export function createEquipmentMarkerHtml(
  equipmentType: EquipmentType | null | undefined,
  svgContent?: string | null,
): string {
  const markerColor = equipmentType?.color || Colors.orange.medium;

  const defaultToolSvg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path d="M15.6316 7.63137C15.2356 7.23535 15.0376 7.03735 14.9634 6.80902C14.8981 6.60817 14.8981 6.39183 14.9634 6.19098C15.0376 5.96265 15.2356 5.76465 15.6316 5.36863L18.47 2.53026C17.7168 2.18962 16.8806 2 16.0002 2C12.6865 2 10.0002 4.68629 10.0002 8C10.0002 8.49104 10.0592 8.9683 10.1705 9.42509C10.2896 9.91424 10.3492 10.1588 10.3387 10.3133C10.3276 10.4751 10.3035 10.5612 10.2289 10.7051C10.1576 10.8426 10.0211 10.9791 9.74804 11.2522L3.50023 17.5C2.6718 18.3284 2.6718 19.6716 3.50023 20.5C4.32865 21.3284 5.6718 21.3284 6.50023 20.5L12.748 14.2522C13.0211 13.9791 13.1576 13.8426 13.2951 13.7714C13.4391 13.6968 13.5251 13.6727 13.6869 13.6616C13.8414 13.651 14.086 13.7106 14.5751 13.8297C15.0319 13.941 15.5092 14 16.0002 14C19.3139 14 22.0002 11.3137 22.0002 8C22.0002 7.11959 21.8106 6.28347 21.47 5.53026L18.6316 8.36863C18.2356 8.76465 18.0376 8.96265 17.8092 9.03684C17.6084 9.1021 17.3921 9.1021 17.1912 9.03684C16.9629 8.96265 16.7649 8.76465 16.3689 8.36863L15.6316 7.63137Z" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
  `;

  let iconSvg = defaultToolSvg;
  if (svgContent) {
    const width = 24;
    const height = 24;
    const hasExplicitSize =
      /<svg[^>]*\bwidth=/.test(svgContent) &&
      /<svg[^>]*\bheight=/.test(svgContent);
    const pathContent =
      svgContent
        .match(/<path[^>]*\/?>|<path[^>]*>[\s\S]*?<\/path>/g)
        ?.join("") || svgContent;

    iconSvg = hasExplicitSize
      ? svgContent
      : `<svg width="${width}" height="${height}" viewBox="0 0 384 512" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">${pathContent}</svg>`;
  } else if (equipmentType?.icon) {
    iconSvg = `<img src="${equipmentType.icon}" width="16" height="16" style="object-fit:contain;filter:brightness(0) invert(1);" />`;
  }

  return `
    <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; cursor: pointer;">
      <div style="
        width: 28px;
        height: 28px;
        background-color: ${markerColor};
        border-radius: 8px;
        border: 2px solid white;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 2px 4px rgba(0,0,0,0.2);
      ">
        <div style="width: 16px; height: 16px; display: flex; align-items: center; justify-content: center;">
          ${iconSvg}
        </div>
      </div>
    </div>
  `;
}

export function createMarkerHtmlFromConfig(marker: MarkerConfig): string {
  switch (marker.type) {
    case "incident":
      return incidentMarkerHtml();
    case "inventory":
      return createInventoryMarkerHtml();
    case "equipment":
      return createEquipmentMarkerHtml(marker.equipmentType);
    case "pin":
      return createMarkerHtml(marker.department, marker.department?.icon);
    case "location":
      return "";
  }
}
