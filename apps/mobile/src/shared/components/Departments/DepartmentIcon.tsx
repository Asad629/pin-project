import type { Department } from "@pin/contracts/entities";
import { useSvg } from "hooks/shared/useFetchSvg";
import { View, ViewStyle } from "react-native";
import { SvgXml } from "react-native-svg";

interface DepartmentIconProps {
  department?: Partial<Department> | null;
  containerSize?: number;
  size?: number;
  containerStyle?: ViewStyle;
  showContainer?: boolean;
  style?: ViewStyle;
  showBorder?: boolean;
  borderWidth?: number;
  borderColor?: string;
}

const DepartmentIcon = ({
  department,
  containerSize = 32,
  size = 16,
  containerStyle,
  showContainer = true,
  style,
  showBorder = false,
  borderWidth = 2,
  borderColor = "white",
}: DepartmentIconProps) => {
  const svgContent = useSvg(department?.icon);

  const icon = <SvgXml xml={svgContent} width={size} height={size} />;

  if (!showContainer) {
    return icon;
  }

  return (
    <View
      style={[
        {
          width: containerSize,
          height: containerSize,
          borderRadius: 48,
          backgroundColor: department?.color,
          alignItems: "center",
          justifyContent: "center",
          padding: size / 3,
          ...(showBorder && { borderWidth, borderColor }),
        },
        containerStyle,
        style,
      ]}
    >
      {icon}
    </View>
  );
};

export default DepartmentIcon;
