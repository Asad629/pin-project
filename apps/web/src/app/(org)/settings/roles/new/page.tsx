"use client";

import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import { useCreateRole } from "@/components/roles/hooks/use-roles";
import { RoleEditor } from "@/components/roles/role-editor";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { useHasPermission } from "@/hooks/use-auth-access";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function CreateRolePage() {
  const router = useRouter();
  const canWrite = useHasPermission("users.write");
  const createRole = useCreateRole();

  useEffect(() => {
    if (!canWrite) router.replace("/settings");
  }, [canWrite, router]);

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
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>New Role</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </PageHeader>

      <div className="flex-1 overflow-y-auto">
        <div className="w-full max-w-5xl px-6 py-6">
          <div className="mb-6">
            <h1 className="text-lg font-semibold tracking-tight text-heading">
              Create New Role
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Define a new role with specific permissions.
            </p>
          </div>

          <RoleEditor
            onSubmit={async (values) => {
              await createRole.mutateAsync(values);
              router.push("/settings/roles");
            }}
            onCancel={() => router.push("/settings/roles")}
            isLoading={createRole.isPending}
          />
        </div>
      </div>
    </PageShell>
  );
}
