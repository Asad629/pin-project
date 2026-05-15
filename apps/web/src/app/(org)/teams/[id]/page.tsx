"use client";

import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import { DepartmentIcon } from "@/components/shared/avatars/department-icon";
import { TeamActivityTab } from "@/components/teams/details/team-activity-tab";
import { TeamEditDialog } from "@/components/teams/details/team-edit-dialog";
import { TeamEquipmentTab } from "@/components/teams/details/team-equipment-tab";
import { TeamInfoTab } from "@/components/teams/details/team-info-tab";
import {
  useDeleteDepartment,
  useTeamDetails,
} from "@/components/teams/hooks/use-departments";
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
import { useHasPermission } from "@/hooks/use-auth-access";
import { useAuthStore } from "@/lib/stores";
import { cn } from "@/lib/utils";
import { AlertTriangle, Menu, Pencil, Trash2, Users } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { parseAsStringLiteral, useQueryState } from "nuqs";
import { use, useState } from "react";

export default function TeamDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const router = useRouter();
  const canWriteDepartments = useHasPermission("departments.write");
  const canDeleteDepartments = useHasPermission("departments.delete");
  const currentUser = useAuthStore((state) => state.user);
  const { id } = use(params);
  const isOwnTeam = currentUser?.departments?.some((d) => d.id === id) ?? false;
  const showAllTabs = canWriteDepartments || isOwnTeam;
  const { data: team, isLoading, error } = useTeamDetails(id);
  const deleteDepartment = useDeleteDepartment();
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [activeTab, setActiveTab] = useQueryState(
    "tab",
    parseAsStringLiteral(["info", "pins", "equipment"] as const).withDefault(
      "info",
    ),
  );

  const handleDelete = async () => {
    if (!team) return;
    await deleteDepartment.mutateAsync(team.id);
    setIsDeleteOpen(false);
    router.push("/teams");
  };

  return (
    <>
      <PageShell>
        <PageHeader>
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link href="/teams">Teams</Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              {team && (
                <>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbPage className="max-w-50 truncate">
                      {team.name}
                    </BreadcrumbPage>
                  </BreadcrumbItem>
                </>
              )}
            </BreadcrumbList>
          </Breadcrumb>
          {team && canWriteDepartments && (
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
                    Edit Team
                  </DropdownMenuItem>
                  {canDeleteDepartments && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={() => setIsDeleteOpen(true)}
                        className="text-red-600 focus:text-red-600"
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete Team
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
              <p className="text-lg font-medium">Failed to load team</p>
              <p className="text-sm">
                {error instanceof Error ? error.message : "Unknown error"}
              </p>
            </div>
          ) : !team ? (
            <div className="flex flex-col items-center justify-center py-24 text-muted-foreground">
              <Users className="h-12 w-12 mb-3 text-muted-foreground/70" />
              <p className="text-lg font-medium">Team not found</p>
            </div>
          ) : (
            <>
              <div className="bg-surface border-b px-4">
                <div className="flex items-center gap-4 py-4">
                  <DepartmentIcon
                    department={team}
                    containerSize={48}
                    size={24}
                  />
                  <div className="min-w-0 flex-1">
                    <h1 className="text-lg font-semibold tracking-tight text-heading truncate">
                      {team.name}
                    </h1>
                    <p className="text-sm text-muted-foreground">
                      {team.users?.length || 0}{" "}
                      {team.users?.length === 1 ? "member" : "members"}
                    </p>
                  </div>
                </div>
                <div className="flex gap-1">
                  {(showAllTabs
                    ? ([
                        { id: "info", label: "Info", count: undefined },
                        { id: "pins", label: "Pins", count: team.pinsCount },
                        {
                          id: "equipment",
                          label: "Equipment",
                          count: team.equipmentCount,
                        },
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

              {activeTab === "info" ? (
                <div className="overflow-y-auto flex-1 p-4 pt-10 pb-16">
                  <div className="max-w-2xl mx-auto space-y-4">
                    <TeamInfoTab team={team} />
                  </div>
                </div>
              ) : showAllTabs && activeTab === "pins" ? (
                <div className="flex-1 overflow-y-auto p-4">
                  <TeamActivityTab team={team} />
                </div>
              ) : showAllTabs && activeTab === "equipment" ? (
                <div className="flex-1 overflow-y-auto p-4">
                  <TeamEquipmentTab team={team} />
                </div>
              ) : null}
            </>
          )}
        </div>
      </PageShell>

      {team && canWriteDepartments && (
        <>
          <TeamEditDialog
            team={team}
            open={isEditOpen}
            onOpenChange={setIsEditOpen}
          />

          <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Delete Team</DialogTitle>
                <DialogDescription>
                  Are you sure you want to delete {team.name}? This will also
                  delete all users and pins in this team. This action cannot be
                  undone.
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
                  disabled={deleteDepartment.isPending}
                >
                  {deleteDepartment.isPending && (
                    <Spinner className="h-4 w-4 mr-2" />
                  )}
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
