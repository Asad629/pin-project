"use client";

import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import { UserAvatar } from "@/components/shared/avatars/user-avatar";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Spinner } from "@/components/ui/spinner";
import { UserAssignedPinsTab } from "@/components/users/details/user-assigned-pins-tab";
import { UserCreatedPinsTab } from "@/components/users/details/user-created-pins-tab";
import { UserEditDialog } from "@/components/users/details/user-edit-dialog";
import { UserInfoTab } from "@/components/users/details/user-info-tab";
import { UserMediaTab } from "@/components/users/details/user-media-tab";
import { UserRoleTab } from "@/components/users/details/user-role-tab";
import {
  useDeleteUser,
  useUserDetails,
} from "@/components/users/hooks/use-users";
import { useHasPermission } from "@/hooks/use-auth-access";
import { useAuthStore } from "@/lib/stores";
import { cn, getFullName } from "@/lib/utils";
import { AlertTriangle, Menu, Pencil, Trash2, User } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { parseAsStringLiteral, useQueryState } from "nuqs";
import { use, useState } from "react";

export default function UserDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const router = useRouter();
  const canWrite = useHasPermission("users.write");
  const canDelete = useHasPermission("users.delete");
  const currentUser = useAuthStore((state) => state.user);
  const { id } = use(params);
  const isSelf = currentUser?.id === id;
  const showAllTabs = canWrite || isSelf;
  const { data: user, isLoading, error } = useUserDetails(id);
  const deleteUser = useDeleteUser();
  const [activeTab, setActiveTab] = useQueryState(
    "tab",
    parseAsStringLiteral([
      "info",
      "role",
      "created",
      "assigned",
      "media",
    ] as const).withDefault("info"),
  );
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const handleDelete = async () => {
    if (!user) return;
    await deleteUser.mutateAsync(user.id);
    setIsDeleteOpen(false);
    router.push("/users");
  };

  return (
    <>
      <PageShell>
        <PageHeader>
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link href="/users">Users</Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              {user && (
                <>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbPage className="max-w-50 truncate">
                      {getFullName(user)}
                    </BreadcrumbPage>
                  </BreadcrumbItem>
                </>
              )}
            </BreadcrumbList>
          </Breadcrumb>
          {user && canWrite && (
            <div className="ml-auto">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="default"
                    className="h-8 px-2 gap-1 text-xs font-medium bg-blue-500/15 text-blue-700 dark:text-blue-300 border border-blue-500/30 hover:bg-blue-500/25 rounded-full"
                  >
                    <Menu className="h-4 w-4" />
                    <span>Menu</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-44">
                  <DropdownMenuItem onClick={() => setIsEditOpen(true)}>
                    <Pencil className="h-4 w-4 mr-2" />
                    Edit User
                  </DropdownMenuItem>
                  {!isSelf && canDelete && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={() => setIsDeleteOpen(true)}
                        className="text-red-600 focus:text-red-600"
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete User
                      </DropdownMenuItem>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          )}
        </PageHeader>

        <div className="flex flex-1 flex-col min-w-0 min-h-0 overflow-hidden">
          {isLoading ? (
            <div className="flex items-center justify-center py-24">
              <Spinner className="h-8 w-8" />
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center py-24 text-muted-foreground">
              <AlertTriangle className="h-12 w-12 mb-3 text-muted-foreground/70" />
              <p className="text-lg font-medium">Failed to load user</p>
              <p className="text-sm">
                {error instanceof Error ? error.message : "Unknown error"}
              </p>
            </div>
          ) : !user ? (
            <div className="flex flex-col items-center justify-center py-24 text-muted-foreground">
              <User className="h-12 w-12 mb-3 text-muted-foreground/70" />
              <p className="text-lg font-medium">User not found</p>
            </div>
          ) : (
            <>
              <div className="bg-surface border-b px-4">
                <div className="flex items-center gap-4 py-4">
                  <UserAvatar user={user} size={48} />
                  <div className="min-w-0 flex-1">
                    <h1 className="text-lg font-semibold tracking-tight text-heading truncate">
                      {getFullName(user)}
                    </h1>
                    <p className="text-sm text-muted-foreground">
                      {user.role.name}
                    </p>
                  </div>
                </div>
                <div className="flex gap-1">
                  {(showAllTabs
                    ? ([
                        { id: "info", label: "Info", count: undefined },
                        {
                          id: "role",
                          label: "Role & Permissions",
                          count: undefined,
                        },
                        {
                          id: "created",
                          label: "Pins Created",
                          count: user.createdPinsCount,
                        },
                        {
                          id: "assigned",
                          label: "Pins Assigned",
                          count: user.assignedPinsCount,
                        },
                        { id: "media", label: "Media", count: user.mediaCount },
                      ] as const)
                    : ([
                        { id: "info", label: "Info", count: undefined },
                      ] as const)
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={cn(
                        "px-4 py-3 text-sm font-medium border-b-2 transition-colors flex items-center gap-2",
                        activeTab === tab.id
                          ? "border-foreground text-foreground"
                          : "border-transparent text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {tab.label}
                      {tab.count !== undefined && tab.count > 0 && (
                        <span className="px-1.5 py-0.5 rounded-full bg-muted text-xs font-medium text-foreground">
                          {tab.count}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {activeTab === "info" && (
                <div className="overflow-y-auto flex-1 p-4 pt-10 pb-16">
                  <div className="max-w-2xl mx-auto space-y-4">
                    <UserInfoTab user={user} />
                  </div>
                </div>
              )}
              {showAllTabs && activeTab === "role" && (
                <div className="overflow-y-auto flex-1 p-4 pt-10 pb-16">
                  <div className="max-w-2xl mx-auto space-y-4">
                    <UserRoleTab user={user} />
                  </div>
                </div>
              )}
              {showAllTabs && activeTab === "created" && (
                <div className="flex-1 overflow-y-auto p-4">
                  <UserCreatedPinsTab user={user} />
                </div>
              )}
              {showAllTabs && activeTab === "assigned" && (
                <div className="flex-1 overflow-y-auto p-4">
                  <UserAssignedPinsTab user={user} />
                </div>
              )}
              {showAllTabs && activeTab === "media" && (
                <div className="overflow-y-auto flex-1 p-4 pt-10 pb-16">
                  <div className="max-w-7xl mx-auto">
                    <UserMediaTab user={user} />
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </PageShell>

      {user && canWrite && (
        <>
          <UserEditDialog
            user={user}
            open={isEditOpen}
            onOpenChange={setIsEditOpen}
          />

          <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Delete User</DialogTitle>
                <DialogDescription>
                  Are you sure you want to delete {getFullName(user)}? This
                  action cannot be undone.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setIsDeleteOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  onClick={handleDelete}
                  disabled={deleteUser.isPending}
                >
                  {deleteUser.isPending && <Spinner className="h-4 w-4 mr-2" />}
                  Delete
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </>
      )}
    </>
  );
}
