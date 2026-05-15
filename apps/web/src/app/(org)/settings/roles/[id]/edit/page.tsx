"use client";

import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import { useRoles, useUpdateRole } from "@/components/roles/hooks/use-roles";
import { RoleEditor } from "@/components/roles/role-editor";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Spinner } from "@/components/ui/spinner";
import { useHasPermission } from "@/hooks/use-auth-access";
import { AlertTriangle, Shield } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useEffect } from "react";

export default function EditRolePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const router = useRouter();
  const canWrite = useHasPermission("users.write");
  const { id } = use(params);
  const { data: roles = [], isLoading, error } = useRoles();
  const updateRole = useUpdateRole();

  const role = roles.find((r) => r.id === id);

  useEffect(() => {
    if (!canWrite) router.replace("/settings");
  }, [canWrite, router]);

  useEffect(() => {
    if (!isLoading && role?.isLocked) router.replace(`/settings/roles/${id}`);
  }, [isLoading, role, id, router]);

  if (!canWrite) return null;

  return (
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
                  <BreadcrumbLink asChild>
                    <Link href={`/settings/roles/${id}`}>{role.name}</Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>Edit</BreadcrumbPage>
                </BreadcrumbItem>
              </>
            )}
          </BreadcrumbList>
        </Breadcrumb>
      </PageHeader>

      <div className="flex-1 overflow-y-auto">
        <div className="w-full max-w-5xl px-6 py-6">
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
            <>
              <div className="mb-6">
                <h1 className="text-lg font-semibold tracking-tight text-heading">
                  Edit Role
                </h1>
                <p className="text-sm text-muted-foreground mt-1">
                  Update this role&apos;s name, scope, and permissions.
                </p>
              </div>
              <RoleEditor
                defaultValues={role}
                onSubmit={async (values) => {
                  await updateRole.mutateAsync({ id, data: values });
                  router.replace(`/settings/roles/${id}`);
                }}
                onCancel={() => router.push(`/settings/roles/${id}`)}
                isLoading={updateRole.isPending}
              />
            </>
          )}
        </div>
      </div>
    </PageShell>
  );
}
