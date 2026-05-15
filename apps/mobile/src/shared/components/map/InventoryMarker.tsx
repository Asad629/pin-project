import Colors from "src/shared/colors";

const InventoryMarker = (svgContent?: string | null) => {
  const markerColor = Colors.green.medium;

  const defaultToolSvg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 15 15" fill="none">
      <path d="M0.5 3.49805L7.5 0.5L14.5 3.49805M0.5 3.49805L7.5 6.49609M0.5 3.49805V3.5M14.5 3.49805L7.5 6.49609M14.5 3.49805V11.5L7.5 14.5M14.5 3.49805L7.5 6.5V14.5M7.5 6.49609V14.5M7.5 6.49609L0.5 3.5M7.5 14.5L0.5 11.5V3.5" stroke="white" stroke-linejoin="round"/>
    </svg>
  `;

  let wrappedSvg = defaultToolSvg;
  if (svgContent) {
    const width = 24;
    const height = 24;

    const hasExplicitSize =
      /<svg[^>]*\bwidth=/.test(svgContent) &&
      /<svg[^>]*\bheight=/.test(svgContent);

    const pathContent =
      svgContent.match(/<path.*?<\/path>/gs)?.join("") || svgContent;

    wrappedSvg = hasExplicitSize
      ? svgContent
      : `
        <svg width="${width}" height="${height}" viewBox="0 0 384 512" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">
          ${pathContent}
        </svg>
      `;
  }

  return `
    <div style="display: flex; flex-direction: column; align-items: center; justify-content: center;">
      <div style="
        width: 28px;
        height: 28px;
        background-color: ${markerColor};
        border-radius: 8px;
        border: 2px solid white;
        display: flex;
        align-items: center;
        justify-content: center;
      ">
        <div style="width: 16px; height: 16px; display: flex; align-items: center; justify-content: center;">
          ${wrappedSvg}
        </div>
      </div>
    </div>
  `;
};

export default InventoryMarker;
