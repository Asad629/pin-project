"use client";

import { chatService } from "@/lib/services/chat-service";
import { useAuthStore } from "@/lib/stores";
import { getFullName } from "@/lib/utils";
import {
  ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import type { Event } from "stream-chat";
import { Chat, useCreateChatClient } from "stream-chat-react";
import "stream-chat-react/dist/css/v2/index.css";

const apiKey = process.env.NEXT_PUBLIC_STREAM_API_KEY;

type ChatProviderContextType = {
  isConnected: boolean;
  unreadCount: number;
};

const ChatProviderContext = createContext<ChatProviderContextType>({
  isConnected: false,
  unreadCount: 0,
});

export function useChatProvider() {
  return useContext(ChatProviderContext);
}

export function ChatProvider({ children }: { children: ReactNode }) {
  const { user, isAuthenticated } = useAuthStore();

  if (!isAuthenticated || !user) {
    return (
      <ChatProviderContext.Provider
        value={{ isConnected: false, unreadCount: 0 }}
      >
        {children}
      </ChatProviderContext.Provider>
    );
  }

  return <ConnectedChatProvider user={user}>{children}</ConnectedChatProvider>;
}

function ConnectedChatProvider({
  children,
  user,
}: {
  children: ReactNode;
  user: {
    id: string;
    firstName: string;
    lastName: string;
    profilePicture?: string | null;
  };
}) {
  const [unreadCount, setUnreadCount] = useState(0);

  const tokenProvider = useCallback(async () => {
    const { isAuthenticated } = useAuthStore.getState();
    if (!isAuthenticated) throw new Error("Not authenticated");
    return await chatService.getStreamToken();
  }, []);

  const chatClient = useCreateChatClient({
    apiKey: apiKey!,
    tokenOrProvider: tokenProvider,
    userData: {
      id: user.id,
      name: getFullName(user),
      image: user.profilePicture || undefined,
    },
  });

  const isConnected = Boolean(chatClient?.userID);

  useEffect(() => {
    if (!chatClient || !isConnected) {
      // Sync with external Stream Chat state - reset count when disconnected
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setUnreadCount(0);
      return;
    }

    // Get initial count
    if (chatClient.user && "total_unread_count" in chatClient.user) {
      setUnreadCount(chatClient.user.total_unread_count || 0);
    }

    // Listen for events that update unread count
    const handleEvent = (event: Event) => {
      if (event.total_unread_count !== undefined) {
        setUnreadCount(event.total_unread_count);
      }
    };

    chatClient.on("message.new", handleEvent);
    chatClient.on("notification.message_new", handleEvent);
    chatClient.on("notification.mark_read", handleEvent);

    return () => {
      chatClient.off("message.new", handleEvent);
      chatClient.off("notification.mark_read", handleEvent);
      chatClient.off("notification.message_new", handleEvent);
    };
  }, [chatClient, isConnected]);

  return (
    <ChatProviderContext.Provider value={{ isConnected, unreadCount }}>
      {chatClient ? <Chat client={chatClient}>{children}</Chat> : children}
    </ChatProviderContext.Provider>
  );
}
