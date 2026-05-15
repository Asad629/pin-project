"use client";

import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import { useCreateProject } from "@/components/projects/hooks";
import { ProjectForm } from "@/components/projects/project-form";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function CreateProjectPage() {
  const router = useRouter();
  const createProject = useCreateProject();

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
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Create Project</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </PageHeader>

      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-2xl mx-auto space-y-6">
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-heading">
              Create Project
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Group related pins and documents in one place.
            </p>
          </div>

          <ProjectForm
            mode="create"
            submitLabel="Create Project"
            isSubmitting={createProject.isPending}
            onCancel={() => router.push("/projects")}
            onSubmit={async (data) => {
              const project = await createProject.mutateAsync(data);
              router.push(`/projects/${project.id}`);
            }}
          />
        </div>
      </div>
    </PageShell>
  );
}
