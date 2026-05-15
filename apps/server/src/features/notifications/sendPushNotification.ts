import { Expo } from "expo-server-sdk";
import { removeStaleToken } from "./tokenCleanup";

const expo = new Expo();

export const sendPushNotification = async (
  expoPushToken: string,
  title: string,
  body: string,
  data?: Record<string, unknown>,
  badge?: number,
  subtitle?: string,
): Promise<void> => {
  if (!Expo.isExpoPushToken(expoPushToken)) {
    await removeStaleToken(expoPushToken);
    return;
  }

  const messages = [
    {
      to: expoPushToken,
      sound: "default" as const,
      title,
      subtitle,
      body,
      data,
      badge,
    },
  ];

  const [ticket] = await expo.sendPushNotificationsAsync(messages);
  if (
    ticket.status === "error" &&
    ticket.details?.error === "DeviceNotRegistered"
  ) {
    await removeStaleToken(expoPushToken);
  }
};
