"use client";

import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import {
  useProjectDetails,
  useUpdateProject,
} from "@/components/projects/hooks";
import { ProjectForm } from "@/components/projects/project-form";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Spinner } from "@/components/ui/spinner";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { use } from "react";

export default function EditProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { data: project, isLoading, error } = useProjectDetails(id);
  const updateProject = useUpdateProject();

  return (
    <PageShell>
      <PageHeader>
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href="/projects">Projects</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            {project ? (
              <>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link href={`/projects/${project.id}`}>
                      {project.title}
                    </Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
              </>
            ) : null}
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Edit Project</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </PageHeader>

      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-2xl mx-auto space-y-6">
          {isLoading ? (
            <div className="flex items-center justify-center py-24">
              <Spinner className="h-8 w-8" />
            </div>
          ) : error || !project ? (
            <div className="rounded-lg border bg-surface p-6 text-sm text-muted-foreground">
              {error instanceof Error ? error.message : "Project not found"}
            </div>
          ) : (
            <>
              <div>
                <h1 className="text-lg font-semibold tracking-tight text-heading">
                  Edit Project
                </h1>
                <p className="text-sm text-muted-foreground mt-1">
                  Update project details and status.
                </p>
              </div>

              <ProjectForm
                mode="edit"
                initialProject={project}
                submitLabel="Save Changes"
                isSubmitting={updateProject.isPending}
                onCancel={() => router.push(`/projects/${project.id}`)}
                onSubmit={async (data) => {
                  await updateProject.mutateAsync({ id: project.id, data });
                  router.push(`/projects/${project.id}`);
                }}
              />
            </>
          )}
        </div>
      </div>
    </PageShell>
  );
}
