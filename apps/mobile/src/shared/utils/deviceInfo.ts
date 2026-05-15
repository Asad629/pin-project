import * as Application from "expo-application";
import * as Device from "expo-device";
import { Platform } from "react-native";

export interface DeviceInfo {
  deviceModel: string;
  osVersion: string;
  appVersion: string;
  buildNumber: string;
  platform: "iOS" | "Android";
}

export const getDeviceInfo = (): DeviceInfo => {
  const platform = Platform.OS === "ios" ? "iOS" : "Android";

  return {
    deviceModel: Device.modelName || "Unknown Device",
    osVersion: Device.osVersion || "Unknown",
    appVersion: Application.nativeApplicationVersion || "1.0.0",
    buildNumber: Application.nativeBuildVersion || "1",
    platform,
  };
};
