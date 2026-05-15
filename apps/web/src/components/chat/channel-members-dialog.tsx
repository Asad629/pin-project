import { DepartmentIconsStack } from "@/components/shared/department-icons-stack";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { useUsers } from "@/components/users/hooks/use-users";
import { Users } from "lucide-react";
import { useMemo } from "react";
import type { Channel } from "stream-chat";
import { ChatAvatar } from "./chat-avatar";

interface ChannelMembersDialogProps {
  channel: Channel;
  children: React.ReactNode;
}

export function ChannelMembersDialog({
  channel,
  children,
}: ChannelMembersDialogProps) {
  const { data: users, isLoading: isUsersLoading } = useUsers();

  const members = useMemo(() => {
    const memberList = Object.values(channel.state.members || {});
    return memberList
      .map((member) => {
        const id = member.user_id || "";
        const fullUser = users?.find((u) => u.id === id);
        return {
          id,
          name: member.user?.name || "Unknown User",
          image: (member.user as { image?: string } | undefined)?.image,
          departments: fullUser?.departments ?? [],
        };
      })
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [channel, users]);

  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Channel Members ({members.length})
          </DialogTitle>
        </DialogHeader>
        <div className="max-h-100 overflow-y-auto pr-4">
          {isUsersLoading ? (
            <div className="flex items-center justify-center py-12">
              <Spinner className="h-6 w-6" />
            </div>
          ) : (
            <div className="divide-y divide-border">
              {members.map((member) => (
                <div
                  key={member.id}
                  className="flex items-center gap-3 py-3 px-1"
                >
                  <ChatAvatar
                    name={member.name}
                    image={member.image}
                    size={40}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm text-foreground truncate">
                      {member.name}
                    </div>
                    {member.departments.length === 1 ? (
                      <div className="text-xs text-muted-foreground truncate mt-0.5">
                        {member.departments[0].name}
                      </div>
                    ) : member.departments.length > 1 ? (
                      <DepartmentIconsStack
                        departments={member.departments}
                        size="sm"
                        maxVisible={5}
                        className="mt-1"
                      />
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
