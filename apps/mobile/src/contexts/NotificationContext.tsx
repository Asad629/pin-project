import * as Application from "expo-application";
import * as Device from "expo-device";
import type { ReactNode } from "react";
import { createContext, useContext, useEffect, useState } from "react";
import { Platform } from "react-native";
import { registerForPushNotificationsAsync } from "shared/utils/registerForPushNotificationsAsync";
import { useAuth } from "src/contexts/SessionContext";
import { registerPushToken } from "src/services/user";

interface NotificationContextValue {
  expoPushToken: string | null;
  error: Error | null;
  isLoading: boolean;
}

interface NotificationProviderProps {
  children: ReactNode;
}

const NotificationContext = createContext<NotificationContextValue | undefined>(
  undefined,
);

export const useNotification = (): NotificationContextValue => {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error(
      "useNotification must be used within a NotificationProvider",
    );
  }
  return context;
};

export const NotificationProvider = ({
  children,
}: NotificationProviderProps) => {
  const [expoPushToken, setExpoPushToken] = useState<string | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { isReady, isAuthenticated, user } = useAuth();

  useEffect(() => {
    if (!isReady || !isAuthenticated || !user) {
      return;
    }

    const setupNotifications = async () => {
      try {
        setIsLoading(true);

        let token: string | null = null;
        try {
          token = await registerForPushNotificationsAsync();
          setExpoPushToken(token);
        } catch (pushTokenError) {
          console.log("Push token unavailable:", pushTokenError);
        }

        if (token && user) {
          try {
            await registerPushToken({
              userId: user.id,
              token,
              platform: Platform.OS as "ios" | "android",
              osVersion: Device.osVersion || undefined,
              appVersion: Application.nativeApplicationVersion || undefined,
              deviceModel: Device.modelName || undefined,
            });
          } catch (registerError) {
            console.error("Failed to register push token:", registerError);
          }
        }
      } catch (err) {
        const error =
          err instanceof Error
            ? err
            : new Error("Unknown notification setup error");
        setError(error);
      } finally {
        setIsLoading(false);
      }
    };

    setupNotifications();
  }, [isReady, isAuthenticated, user]);

  return (
    <NotificationContext.Provider
      value={{
        expoPushToken,
        error,
        isLoading,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};
