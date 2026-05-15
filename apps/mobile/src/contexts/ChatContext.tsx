import type { User } from "@pin/contracts/entities";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { AppState } from "react-native";
import {
  useEffectiveColorScheme,
  useThemeColors,
} from "src/hooks/useThemeColors";
import type { StreamChat } from "stream-chat";
import type { DeepPartial, Theme } from "stream-chat-expo";
import { Chat, OverlayProvider, useCreateChatClient } from "stream-chat-expo";
import { STREAM_API_KEY } from "../config/env";
import { getStreamToken } from "../services/chat";
import { getFullName } from "../shared/utils/name";
import { useAuth } from "./SessionContext";

type ChatContextType = {
  client: StreamChat | null;
  isConnected: boolean;
  isConnecting: boolean;
  connectionError: Error | null;
  retryConnection: () => void;
  unreadCount: number;
};

const ChatContext = createContext<ChatContextType | null>(null);

export function useChatContext() {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error("useChatContext must be used within a ChatProvider");
  }
  return context;
}

const DISCONNECTED_VALUE: ChatContextType = {
  client: null,
  isConnected: false,
  isConnecting: false,
  connectionError: null,
  retryConnection: () => {},
  unreadCount: 0,
};

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated } = useAuth();
  const [retryKey, setRetryKey] = useState(0);
  const retryConnection = useCallback(() => {
    setRetryKey((k) => k + 1);
  }, []);

  if (
    !isAuthenticated ||
    !user ||
    !STREAM_API_KEY ||
    STREAM_API_KEY === "MISSING_ENV_VARIABLE"
  ) {
    return (
      <ChatContext.Provider value={DISCONNECTED_VALUE}>
        {children}
      </ChatContext.Provider>
    );
  }

  return (
    <ConnectedChatProvider key={retryKey} user={user} onRetry={retryConnection}>
      {children}
    </ConnectedChatProvider>
  );
}

function ConnectedChatProvider({
  user,
  onRetry,
  children,
}: {
  user: User;
  onRetry: () => void;
  children: React.ReactNode;
}) {
  const themeColors = useThemeColors();
  const colorScheme = useEffectiveColorScheme();
  const [connectionError, setConnectionError] = useState<Error | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);

  const userData = useMemo(
    () => ({
      id: user.id,
      name: getFullName(user),
      image: user.profilePicture || undefined,
    }),
    [user.id, user.firstName, user.lastName, user.profilePicture],
  );

  const tokenProvider = useCallback(async () => {
    try {
      const { token } = await getStreamToken();
      return token;
    } catch (error) {
      setConnectionError(
        error instanceof Error ? error : new Error("Failed to get chat token"),
      );
      throw error;
    }
  }, []);

  const client = useCreateChatClient({
    apiKey: STREAM_API_KEY,
    userData,
    tokenOrProvider: tokenProvider,
  });

  const [isOnline, setIsOnline] = useState(false);
  const isConnected = !!client?.userID && isOnline;
  const isConnecting = !client && !connectionError;

  useEffect(() => {
    if (!client) {
      setIsOnline(false);
      return;
    }
    if (client.userID) {
      setIsOnline(true);
    }
    const handleConnectionChange = (event: { online?: boolean }) => {
      if (event.online !== undefined) {
        setIsOnline(event.online);
      }
    };
    client.on("connection.changed", handleConnectionChange);
    return () => {
      client.off("connection.changed", handleConnectionChange);
    };
  }, [client]);

  useEffect(() => {
    if (client || connectionError) return;
    const timer = setTimeout(() => {
      setConnectionError(new Error("Connection timed out"));
    }, 15000);
    return () => clearTimeout(timer);
  }, [client, connectionError]);

  useEffect(() => {
    if (client) setConnectionError(null);
  }, [client]);

  useEffect(() => {
    if (!client || !isConnected) {
      setUnreadCount(0);
      return;
    }

    const fetchUnreadCount = async () => {
      try {
        const response = await client.getUnreadCount();
        setUnreadCount(response.total_unread_count);
      } catch (e) {
        console.error("Failed to fetch unread count:", e);
      }
    };

    fetchUnreadCount();

    const listener = client.on((event) => {
      if (event.total_unread_count !== undefined) {
        setUnreadCount(event.total_unread_count);
      } else if (event.type === "connection.recovered") {
        fetchUnreadCount();
      }
    });

    const appStateSubscription = AppState.addEventListener(
      "change",
      (nextAppState) => {
        if (nextAppState === "active") {
          fetchUnreadCount();
        }
      },
    );

    return () => {
      listener.unsubscribe();
      appStateSubscription.remove();
    };
  }, [client, isConnected]);

  const contextValue: ChatContextType = useMemo(
    () => ({
      client,
      isConnected,
      isConnecting,
      connectionError,
      retryConnection: onRetry,
      unreadCount,
    }),
    [client, isConnected, isConnecting, connectionError, onRetry, unreadCount],
  );

  const chatTheme = useMemo<DeepPartial<Theme>>(
    () => ({
      colors: {
        white_snow: themeColors.ui.background,
        bg_gradient_start: themeColors.ui.background,
        targetedMessageBackground: themeColors.ui.card,
      },
      channelListMessenger: {
        flatList: {
          backgroundColor: themeColors.ui.background,
        },
        flatListContent: {
          backgroundColor: themeColors.ui.background,
        },
      },
      messageList: {
        container: {
          backgroundColor: themeColors.ui.background,
          alignItems: "stretch" as const,
        },
        listContainer: {
          backgroundColor: themeColors.ui.background,
        },
        contentContainer: {
          backgroundColor: themeColors.ui.background,
        },
        messageContainer: {
          backgroundColor: themeColors.ui.background,
        },
        inlineUnreadIndicator: {
          container: {
            backgroundColor: themeColors.ui.separator,
          },
          text: {
            color: themeColors.ui.textSecondary,
          },
        },
      },
      messageInput: {
        container: {
          backgroundColor: themeColors.ui.background,
        },
        composerContainer: {
          backgroundColor: themeColors.ui.background,
        },
        inputBox: {
          color: themeColors.ui.text,
          fontSize: 16,
          paddingVertical: 8,
          paddingHorizontal: 12,
        },
        inputBoxContainer: {
          backgroundColor: themeColors.ui.card,
          borderColor: themeColors.ui.border,
        },
        autoCompleteInputContainer: {
          backgroundColor: themeColors.ui.card,
        },
      },
    }),
    [
      themeColors.ui.background,
      themeColors.ui.card,
      themeColors.ui.border,
      themeColors.ui.text,
      themeColors.ui.separator,
      themeColors.ui.textSecondary,
    ],
  );

  if (!client) {
    return (
      <ChatContext.Provider value={contextValue}>
        {children}
      </ChatContext.Provider>
    );
  }

  return (
    <ChatContext.Provider value={contextValue}>
      <OverlayProvider>
        <Chat client={client} style={chatTheme} key={colorScheme}>
          {children}
        </Chat>
      </OverlayProvider>
    </ChatContext.Provider>
  );
}
