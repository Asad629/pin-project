import type { Department } from "@pin/contracts/entities";
import type { ColorPalette } from "shared/colors";

const SVG_CACHE_MAX = 150;
const svgPathCache = new Map<string, string>();

const CustomMarker = (
  assignedDepartment: Department | null,
  departmentSvg: string,
  name: string = "",
  isPrivate: boolean = false,
  colors: ColorPalette,
): string => {
  const DEFAULT_MARKER_COLOR = colors.blue.medium;
  const svg = departmentSvg || "";

  let pathContent = svgPathCache.get(svg);
  if (!pathContent) {
    const hasExplicitSize =
      /<svg[^>]*\bwidth=/.test(svg) && /<svg[^>]*\bheight=/.test(svg);

    if (hasExplicitSize) {
      pathContent = svg;
    } else {
      const paths = svg.match(/<path.*?<\/path>/gs)?.join("") || svg;
      pathContent = `<svg width="24" height="24" viewBox="0 0 384 512" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">${paths}</svg>`;
    }
    if (svgPathCache.size >= SVG_CACHE_MAX) {
      const firstKey = svgPathCache.keys().next().value;
      if (firstKey !== undefined) svgPathCache.delete(firstKey);
    }
    svgPathCache.set(svg, pathContent);
  }

  const nameLabel = name
    ? `<div style="font-size:12px;min-height:16px;text-align:center">${name}</div>`
    : "";

  const privateBorder = isPrivate
    ? '<circle cx="20" cy="20" r="19" fill="none" stroke="#3A3F58" stroke-width="2" stroke-dasharray="4 2"/>'
    : "";

  const markerColor = assignedDepartment?.color || DEFAULT_MARKER_COLOR;

  return `<div style="display:flex;flex-direction:column;align-items:center">${nameLabel}<svg xmlns="http://www.w3.org/2000/svg" width="36" height="40" viewBox="0 0 40 46"><path fill-rule="evenodd" clip-rule="evenodd" d="M20 0C8.95431 0 0 8.95431 0 20C0 28.3657 5.13634 35.5318 12.4275 38.5167C12.6852 38.6222 12.9222 38.7742 13.1195 38.9707L18.5885 44.4189C19.3689 45.1964 20.6311 45.1964 21.4115 44.4189L26.8805 38.9707C27.0778 38.7742 27.3148 38.6222 27.5725 38.5167C34.8637 35.5318 40 28.3657 40 20C40 8.95431 31.0457 0 20 0Z" fill="white"/><circle cx="20" cy="20" r="17" fill="${markerColor}"/>${privateBorder}<foreignObject x="8" y="8" width="24" height="24"><div xmlns="http://www.w3.org/1999/xhtml" style="width:24px;height:24px;display:flex;align-items:center;justify-content:center">${pathContent}</div></foreignObject></svg></div>`;
};

export default CustomMarker;
