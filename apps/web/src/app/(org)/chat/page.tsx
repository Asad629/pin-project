"use client";

import { ChatTab } from "@/components/chat/chat-tab";
import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import { HeaderButton } from "@/components/shared/header-button";
import { Mail, MessageSquare } from "lucide-react";
import { useState } from "react";

export default function ChatPage() {
  const [newChatOpen, setNewChatOpen] = useState(false);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [hasUnread, setHasUnread] = useState(false);

  return (
    <PageShell>
      <PageHeader>
        <h1 className="text-lg font-semibold tracking-tight text-heading">
          Chat
        </h1>
        <div className="ml-auto flex items-center gap-2">
          <button
            onClick={() => setUnreadOnly((prev) => !prev)}
            className={`relative p-2 rounded-lg transition-colors ${
              unreadOnly
                ? "text-blue-600 dark:text-blue-400 bg-blue-500/10"
                : "text-foreground hover:bg-muted"
            }`}
          >
            <Mail className="h-5 w-5" />
            {hasUnread && (
              <span
                className={`absolute top-1.5 right-1.5 w-2 h-2 rounded-full ${
                  unreadOnly ? "bg-blue-600" : "bg-red-500"
                }`}
              />
            )}
          </button>
          <HeaderButton color="blue" onClick={() => setNewChatOpen(true)}>
            <MessageSquare className="h-3.5 w-3.5" />
            New Chat
          </HeaderButton>
        </div>
      </PageHeader>
      <div className="flex-1 min-h-0 overflow-hidden">
        <ChatTab
          newChatDialogOpen={newChatOpen}
          onNewChatDialogChange={setNewChatOpen}
          unreadOnly={unreadOnly}
          onHasUnreadChange={setHasUnread}
        />
      </div>
    </PageShell>
  );
}
