import { ActionSheetProvider } from "@expo/react-native-action-sheet";
import { BottomSheetModalProvider } from "@gorhom/bottom-sheet";
import { notificationKeys } from "@pin/query-keys";
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import * as Sentry from "@sentry/react-native";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ChatProvider, NotificationProvider } from "contexts";
import dayjs from "dayjs";
import timezone from "dayjs/plugin/timezone";
import utc from "dayjs/plugin/utc";
import * as Notifications from "expo-notifications";
import { Stack } from "expo-router";
import * as TaskManager from "expo-task-manager";
import { useCallback, useEffect } from "react";
import { Appearance, LogBox, Platform, StatusBar } from "react-native";
import "react-native-gesture-handler";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { PaperProvider } from "react-native-paper";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { Toaster } from "sonner-native";
import { AuthProvider, useAuth } from "src/contexts/SessionContext";
import { useEffectiveColorScheme } from "src/hooks/useThemeColors";
import {
  useAppActive,
  useNotificationObserver,
  useOTAUpdates,
} from "src/hooks/utils";
import { mixpanel } from "src/mixpanel";
import { ForceUpdateModal, OTAUpdateBanner } from "src/shared/components/ui";

LogBox.ignoreLogs([
  "Bridge cleanup: Component unmounted",
  "getMapData can only be called once",
  "hydrateMapData can only be called once",
]);

dayjs.extend(utc);
dayjs.extend(timezone);

Sentry.init({
  dsn: process.env.EXPO_PUBLIC_SENTRY_DSN,
  enabled: !__DEV__,
  environment:
    { DEV: "development", STG: "staging", PROD: "production" }[
      process.env.EXPO_PUBLIC_APP_VARIANT ?? "PROD"
    ] ?? "production",
  sendDefaultPii: true,
  enableLogs: true,
  tracesSampleRate: process.env.EXPO_PUBLIC_APP_VARIANT === "PROD" ? 0.2 : 1.0,
  replaysOnErrorSampleRate: 1,
  replaysSessionSampleRate: 0.1,
  integrations: [
    Sentry.mobileReplayIntegration(),
    Sentry.feedbackIntegration(),
  ],
});

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      gcTime: 10 * 60 * 1000,
      staleTime: 30 * 1000,
    },
    mutations: {
      onError: (error) => {
        console.error("Global Mutation Error:", error);
      },
    },
  },
});

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

const BACKGROUND_NOTIFICATION_TASK = "BACKGROUND-NOTIFICATION-TASK";

TaskManager.defineTask(
  BACKGROUND_NOTIFICATION_TASK,
  async ({ data, error, executionInfo }) => {
    console.log("✅ Received a notification in the background!", {
      data,
      error,
      executionInfo,
    });
  },
);

Notifications.registerTaskAsync(BACKGROUND_NOTIFICATION_TASK);

function RootLayoutContent() {
  const { isAuthenticated, isReady } = useAuth();
  useOTAUpdates();
  useNotificationObserver();

  useEffect(() => {
    mixpanel.track("App Opened");
  }, []);

  const refreshNotifications = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: notificationKeys.all });
  }, []);

  useAppActive(refreshNotifications);

  return (
    <Stack screenOptions={{ headerShown: false, animation: "none" }}>
      <Stack.Screen
        name="(protected)"
        redirect={!isReady || !isAuthenticated}
      />
      <Stack.Screen name="(auth)" redirect={isReady && isAuthenticated} />
    </Stack>
  );
}

function RootLayout() {
  const effectiveScheme = useEffectiveColorScheme();

  useEffect(() => {
    Appearance.setColorScheme(effectiveScheme);
    StatusBar.setBarStyle(
      effectiveScheme === "dark" ? "light-content" : "dark-content",
    );
    if (Platform.OS === "android") {
      StatusBar.setBackgroundColor("transparent");
      StatusBar.setTranslucent(true);
    }
  }, [effectiveScheme]);

  const showForceUpdateModal = false;
  if (showForceUpdateModal) {
    return <ForceUpdateModal visible />;
  }

  return (
    <SafeAreaProvider>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <KeyboardProvider>
          <QueryClientProvider client={queryClient}>
            <AuthProvider>
              <ChatProvider>
                <NotificationProvider>
                  <PaperProvider>
                    <ActionSheetProvider>
                      <BottomSheetModalProvider>
                        <ThemeProvider
                          value={
                            effectiveScheme === "dark"
                              ? DarkTheme
                              : DefaultTheme
                          }
                        >
                          <RootLayoutContent />
                          <OTAUpdateBanner />
                          <Toaster
                            position="top-center"
                            duration={5000}
                            swipeToDismissDirection="up"
                            closeButton
                          />
                        </ThemeProvider>
                      </BottomSheetModalProvider>
                    </ActionSheetProvider>
                  </PaperProvider>
                </NotificationProvider>
              </ChatProvider>
            </AuthProvider>
          </QueryClientProvider>
        </KeyboardProvider>
      </GestureHandlerRootView>
    </SafeAreaProvider>
  );
}

export default Sentry.wrap(RootLayout);
