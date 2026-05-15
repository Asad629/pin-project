"use client";

import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import {
  useDeleteRole,
  useRoles,
  useUpdateRole,
} from "@/components/roles/hooks/use-roles";
import { RoleDetailView } from "@/components/roles/role-detail-view";
import { HeaderButton } from "@/components/shared/header-button";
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
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Spinner } from "@/components/ui/spinner";
import { useHasPermission } from "@/hooks/use-auth-access";
import { AlertTriangle, MoreVertical, Shield, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useEffect, useState } from "react";

export default function RoleDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const router = useRouter();
  const canWrite = useHasPermission("users.write");
  const { id } = use(params);
  const { data: roles = [], isLoading, error } = useRoles();
  const deleteRole = useDeleteRole();
  const updateRole = useUpdateRole();
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const role = roles.find((r) => r.id === id);

  useEffect(() => {
    if (!canWrite) router.replace("/settings");
  }, [canWrite, router]);

  const handleDelete = async () => {
    await deleteRole.mutateAsync(id);
    setIsDeleteOpen(false);
    router.push("/settings/roles");
  };

  if (!canWrite) return null;

  return (
    <>
      <PageShell>
        <PageHeader>
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link href="/settings">Settings</Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link href="/settings/roles">Roles</Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              {role && (
                <>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbPage className="max-w-50 truncate">
                      {role.name}
                    </BreadcrumbPage>
                  </BreadcrumbItem>
                </>
              )}
            </BreadcrumbList>
          </Breadcrumb>
          {role && !role.isLocked && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <HeaderButton iconOnly className="ml-auto">
                  <MoreVertical className="h-4 w-4" />
                </HeaderButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-44">
                <DropdownMenuItem
                  onClick={() => setIsDeleteOpen(true)}
                  className="text-destructive"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </PageHeader>

        <div className="flex-1 overflow-y-auto">
          <div className="w-full max-w-[1280px] px-6 py-6">
            {isLoading ? (
              <div className="flex items-center justify-center py-24">
                <Spinner className="h-8 w-8" />
              </div>
            ) : error ? (
              <div className="flex flex-col items-center justify-center py-24 text-muted-foreground">
                <AlertTriangle className="h-12 w-12 mb-3 text-muted-foreground/70" />
                <p className="text-lg font-medium">Failed to load role</p>
              </div>
            ) : !role ? (
              <div className="flex flex-col items-center justify-center py-24 text-muted-foreground">
                <Shield className="h-12 w-12 mb-3 text-muted-foreground/70" />
                <p className="text-lg font-medium">Role not found</p>
              </div>
            ) : (
              <RoleDetailView
                key={role.id}
                role={role}
                canEdit={!role.isLocked}
                isSaving={updateRole.isPending}
                onSave={async (values) => {
                  await updateRole.mutateAsync({ id, data: values });
                }}
              />
            )}
          </div>
        </div>
      </PageShell>

      {role && !role.isLocked && (
        <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Delete Role</DialogTitle>
              <DialogDescription>
                {(role.userCount ?? 0) > 0 ? (
                  <>
                    This role is currently assigned to{" "}
                    <strong>
                      {role.userCount} {role.userCount === 1 ? "user" : "users"}
                    </strong>
                    . You must reassign those users to another role before
                    deleting this one.
                  </>
                ) : (
                  <>
                    Are you sure you want to delete the{" "}
                    <strong>{role.name}</strong> role? This action cannot be
                    undone.
                  </>
                )}
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDeleteOpen(false)}>
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={handleDelete}
                disabled={deleteRole.isPending || (role.userCount ?? 0) > 0}
              >
                {deleteRole.isPending && <Spinner className="h-4 w-4 mr-2" />}
                Delete
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
