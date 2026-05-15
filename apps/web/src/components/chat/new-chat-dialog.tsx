"use client";

import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { useUsers } from "@/components/users/hooks/use-users";
import { chatService } from "@/lib/services/chat-service";
import { useAuthStore } from "@/lib/stores";
import { getFullName } from "@/lib/utils";
import type { User } from "@pin/contracts/entities";
import { Check, ChevronLeft, X } from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import type { StreamChat } from "stream-chat";
import { useChatContext } from "stream-chat-react";
import { ChatAvatar } from "./chat-avatar";

type Step = "select" | "group-setup";

interface NewChatDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  client: StreamChat | null;
  onChannelCreated?: (channelId: string) => void;
}

export function NewChatDialog({
  open,
  onOpenChange,
  client: clientProp,
  onChannelCreated,
}: NewChatDialogProps) {
  const chatContext = useChatContext();
  const client = chatContext?.client || clientProp;
  const setActiveChannel = chatContext?.setActiveChannel;
  const { user: currentUser } = useAuthStore();
  const { data: users = [], isLoading } = useUsers();

  const [step, setStep] = useState<Step>("select");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedUsers, setSelectedUsers] = useState<User[]>([]);
  const [groupName, setGroupName] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  const filteredUsers = useMemo(() => {
    if (!users) return [];
    const query = searchQuery.toLowerCase();
    return users.filter((u) => {
      if (u.id === currentUser?.id) return false;
      if (!query) return true;
      return (
        getFullName(u).toLowerCase().includes(query) ||
        u.email.toLowerCase().includes(query) ||
        u.departments?.some((d) => d.name.toLowerCase().includes(query))
      );
    });
  }, [users, searchQuery, currentUser?.id]);

  const handleToggleUser = useCallback((user: User) => {
    setSelectedUsers((prev) => {
      const isSelected = prev.some((u) => u.id === user.id);
      if (isSelected) return prev.filter((u) => u.id !== user.id);
      return [...prev, user];
    });
    setSearchQuery("");
  }, []);

  const handleRemoveUser = useCallback((userId: string) => {
    setSelectedUsers((prev) => prev.filter((u) => u.id !== userId));
  }, []);

  const handleRemoveUserOnSetup = useCallback((userId: string) => {
    setSelectedUsers((prev) => {
      const next = prev.filter((u) => u.id !== userId);
      if (next.length < 2) {
        setTimeout(() => setStep("select"), 0);
      }
      return next;
    });
  }, []);

  const resetAndClose = useCallback(() => {
    if (isCreating) return;
    setSelectedUsers([]);
    setGroupName("");
    setSearchQuery("");
    setStep("select");
    onOpenChange(false);
  }, [isCreating, onOpenChange]);

  const handleStartDM = useCallback(async () => {
    if (selectedUsers.length !== 1 || isCreating || !client) return;

    setIsCreating(true);
    try {
      const result = await chatService.getOrCreateDirectChannel(
        selectedUsers[0].id,
      );
      const channel = client.channel(result.channelType, result.channelId);
      await channel.watch();

      if (setActiveChannel) {
        setActiveChannel(channel);
      } else if (onChannelCreated) {
        onChannelCreated(result.channelId);
      }

      setSelectedUsers([]);
      setSearchQuery("");
      setStep("select");
      onOpenChange(false);
    } catch (error) {
      console.error("Failed to create chat:", error);
      alert(
        error instanceof Error
          ? error.message
          : "Failed to create chat. Please try again.",
      );
    } finally {
      setIsCreating(false);
    }
  }, [
    selectedUsers,
    isCreating,
    client,
    setActiveChannel,
    onChannelCreated,
    onOpenChange,
  ]);

  const handleCreateGroup = useCallback(async () => {
    if (selectedUsers.length < 2 || isCreating || !client) return;

    setIsCreating(true);
    try {
      const memberIds = selectedUsers.map((u) => u.id);
      const result = await chatService.getOrCreateGroupChannel(
        memberIds,
        groupName || undefined,
      );
      const channel = client.channel(result.channelType, result.channelId);
      await channel.watch();

      if (setActiveChannel) {
        setActiveChannel(channel);
      } else if (onChannelCreated) {
        onChannelCreated(result.channelId);
      }

      setSelectedUsers([]);
      setGroupName("");
      setSearchQuery("");
      setStep("select");
      onOpenChange(false);
    } catch (error) {
      console.error("Failed to create group:", error);
      alert(
        error instanceof Error
          ? error.message
          : "Failed to create group. Please try again.",
      );
    } finally {
      setIsCreating(false);
    }
  }, [
    selectedUsers,
    groupName,
    isCreating,
    client,
    setActiveChannel,
    onChannelCreated,
    onOpenChange,
  ]);

  const headerAction = useMemo(() => {
    if (isCreating) {
      return <Spinner className="h-4 w-4" />;
    }
    if (selectedUsers.length === 1) {
      return (
        <button
          onClick={handleStartDM}
          className="text-sm font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 px-3 py-1.5 rounded-md hover:bg-blue-500/10 transition-colors"
        >
          Message
        </button>
      );
    }
    if (selectedUsers.length >= 2) {
      return (
        <button
          onClick={() => setStep("group-setup")}
          className="text-sm font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 px-3 py-1.5 rounded-md hover:bg-blue-500/10 transition-colors"
        >
          Create group
        </button>
      );
    }
    return null;
  }, [selectedUsers.length, isCreating, handleStartDM]);

  if (step === "group-setup") {
    return (
      <Dialog open={open} onOpenChange={resetAndClose}>
        <DialogContent className="max-w-2xl max-h-[80vh] flex flex-col p-0">
          <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setStep("select")}
                className="p-1 rounded-md hover:bg-muted transition-colors"
              >
                <ChevronLeft className="h-5 w-5 text-muted-foreground" />
              </button>
              <h2 className="text-lg font-semibold">New Group</h2>
            </div>
            <button
              onClick={handleCreateGroup}
              disabled={isCreating}
              className="text-sm font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 px-3 py-1.5 rounded-md hover:bg-blue-500/10 transition-colors disabled:opacity-50"
            >
              {isCreating ? <Spinner className="h-4 w-4" /> : "Create"}
            </button>
          </div>

          <div className="flex flex-col flex-1 min-h-0">
            <div className="px-6 pt-4 pb-3">
              <Input
                placeholder="Group name (optional)"
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                maxLength={100}
                autoFocus
              />
            </div>

            <div className="px-6 py-2">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Members: {selectedUsers.length}
              </p>
            </div>

            <div className="flex-1 px-6 pb-6 overflow-y-auto">
              <div className="flex flex-wrap gap-3">
                {selectedUsers.map((user) => (
                  <div
                    key={user.id}
                    className="flex flex-col items-center w-16"
                  >
                    <div className="relative">
                      <ChatAvatar
                        name={getFullName(user)}
                        image={user.profilePicture}
                        size={44}
                      />
                      <button
                        onClick={() => handleRemoveUserOnSetup(user.id)}
                        className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-muted hover:bg-muted flex items-center justify-center transition-colors"
                      >
                        <X className="h-3 w-3 text-muted-foreground" />
                      </button>
                    </div>
                    <span className="text-xs text-foreground mt-1.5 text-center truncate w-full">
                      {user.firstName}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={resetAndClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] flex flex-col p-0">
        <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b">
          <h2 className="text-lg font-semibold">New Chat</h2>
          {headerAction}
        </div>

        <div className="flex flex-col flex-1 min-h-0">
          {/* To: field with chips and search */}
          <div className="px-6 pt-3 pb-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-medium text-muted-foreground">
                To:
              </span>
              {selectedUsers.map((user) => (
                <Badge
                  key={user.id}
                  variant="secondary"
                  className="flex items-center gap-1.5 px-2 py-1 pr-1"
                >
                  <span className="text-xs">{user.firstName}</span>
                  <button
                    onClick={() => handleRemoveUser(user.id)}
                    className="ml-1 rounded-full hover:bg-muted p-0.5 transition-colors"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
              <div className="relative flex-1 min-w-30">
                <Input
                  placeholder={
                    selectedUsers.length === 0 ? "Search people..." : ""
                  }
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="border-0 shadow-none focus-visible:ring-0 px-0 h-8 text-sm"
                />
              </div>
            </div>
          </div>

          <div className="border-b" />

          {/* User List */}
          <div className="flex-1 px-6 overflow-y-auto">
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <Spinner className="h-6 w-6" />
              </div>
            ) : filteredUsers.length === 0 ? (
              <div className="flex items-center justify-center py-8">
                <p className="text-sm text-muted-foreground">
                  {searchQuery ? "No users found" : "No users available"}
                </p>
              </div>
            ) : (
              <div className="py-2">
                {filteredUsers.map((u) => {
                  const isSelected = selectedUsers.some((s) => s.id === u.id);

                  return (
                    <button
                      key={u.id}
                      onClick={() => handleToggleUser(u)}
                      className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors text-left"
                    >
                      <ChatAvatar
                        name={getFullName(u)}
                        image={u.profilePicture}
                        size={44}
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-medium text-foreground truncate">
                            {getFullName(u)}
                          </p>
                          {isSelected && (
                            <div className="ml-2 h-5 w-5 rounded-full bg-blue-600 flex items-center justify-center">
                              <Check className="h-3 w-3 text-white" />
                            </div>
                          )}
                        </div>
                        {u.departments?.[0] && (
                          <p className="text-xs text-muted-foreground truncate">
                            {u.departments[0].name}
                          </p>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
