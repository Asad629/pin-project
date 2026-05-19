import type { ExpoConfig } from "expo/config";

const { version } = require("./package.json");

const IS_DEV = process.env.EXPO_PUBLIC_APP_VARIANT === "DEV";
const IS_STG = process.env.EXPO_PUBLIC_APP_VARIANT === "STG";

const getUniqueIdentifier = (): string => {
  if (IS_DEV) return "com.americandream.pinpoint.dev";
  if (IS_STG) return "com.americandream.pinpoint.staging";
  return "com.americandream.pinpoint";
};

const getAppName = (): string => {
  if (IS_DEV) return "PIN (Dev)";
  if (IS_STG) return "PIN (Stg)";
  return "PIN";
};

const config: ExpoConfig = {
  name: getAppName(),
  slug: "pinpoint",
  version,
  orientation: "portrait",
  icon: "./assets/pin-ios.png",
  userInterfaceStyle: "automatic",
  scheme: "com.americandream.pinpoint",
  updates: {
    url: "https://u.expo.dev/3093c6a0-7b07-46b1-9b7d-9e0febabb0b6",
    enableBsdiffPatchSupport: true,
  },
  runtimeVersion: {
    policy: "appVersion",
  },
  ios: {
    supportsTablet: true,
    bundleIdentifier: getUniqueIdentifier(),
    associatedDomains: ["applinks:pin.works", "applinks:stg.pin.works"],
    infoPlist: {
      NSAppTransportSecurity: {
        NSAllowsArbitraryLoads: IS_DEV,
      },
      UIBackgroundModes: ["fetch", "remote-notification"],
      NSLocationWhenInUseUsageDescription:
        "This app requires access to your location when open.",
      ITSAppUsesNonExemptEncryption: false,
      NSPhotoLibraryUsageDescription:
        "$(PRODUCT_NAME) uses your photo library to let you attach images to issue reports.",
    },
    icon: "./assets/pin-ios.png",
  },
  android: {
    adaptiveIcon: {
      foregroundImage: "./assets/pin-android.png",
      backgroundColor: "#ffffff",
    },
    package: getUniqueIdentifier(),
    googleServicesFile: "./google-services.json",
    softwareKeyboardLayoutMode: "pan",
    permissions: [
      "ACCESS_COARSE_LOCATION",
      "ACCESS_FINE_LOCATION",
      "FOREGROUND_SERVICE",
      "POST_NOTIFICATIONS",
    ],
    blockedPermissions: [
      "android.permission.READ_EXTERNAL_STORAGE",
      "android.permission.WRITE_EXTERNAL_STORAGE",
    ],
    versionCode: 9,
    intentFilters: [
      {
        action: "VIEW",
        autoVerify: true,
        data: [{ scheme: "https", host: "pin.works", pathPrefix: "/" }],
        category: ["BROWSABLE", "DEFAULT"],
      },
    ],
  },
  web: {
    favicon: "./assets/favicon.png",
  },
  plugins: [
    [
      "expo-splash-screen",
      {
        image: "./assets/splash-icon-pin.png",
        backgroundColor: "#000000",
        resizeMode: "contain",
        imageWidth: 200,
      },
    ],
    "expo-router",
    "expo-font",
    [
      "expo-build-properties",
      {
        android: {
          kotlinVersion: "2.1.20",
          compileSdkVersion: 36,
          targetSdkVersion: 35,
          buildToolsVersion: "35.0.0",
          buildArchs: ["armeabi-v7a", "arm64-v8a"],
          allowBackup: false,
        },
      },
    ],
    [
      "expo-image-picker",
      {
        cameraPermission:
          "$(PRODUCT_NAME) uses your camera to take photos and videos to document workplace pins and issues.",
        photosPermission:
          "$(PRODUCT_NAME) uses your photo library to attach visual documentation to pin reports and tasks.",
        microphonePermission:
          "$(PRODUCT_NAME) needs access to your microphone to record audio with videos.",
      },
    ],
    [
      "expo-notifications",
      {
        icon: "./assets/pin-ios.png",
        color: "#ffffff",
        mode: "production",
      },
    ],
    [
      "expo-location",
      {
        locationWhenInUsePermission:
          "$(PRODUCT_NAME) uses your location to show your position on the map, help you find nearby issues, report issues at your current location, and provide navigation within the premises.",
      },
    ],
    [
      "expo-secure-store",
      {
        configureAndroidBackup: true,
      },
    ],
    "expo-video",
    "@react-native-community/datetimepicker",
    "expo-image",
    [
      "@sentry/react-native/expo",
      {
        url: "https://sentry.io/",
        project: "react-native",
        organization: "pin-mr",
      },
    ],
    "./plugins/withDisableWebViewRemoteDebugging.js",
  ],
  extra: {
    eas: {
      projectId: "3093c6a0-7b07-46b1-9b7d-9e0febabb0b6",
    },
  },
  experiments: {
    typedRoutes: true,
    reactCompiler: true,
  },
  owner: "americandream",
};

export default config;
