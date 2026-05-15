import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import { ProjectsTab } from "@/components/projects/projects-tab";
import { headerButtonStyles } from "@/components/shared/header-button";
import { Plus } from "lucide-react";
import Link from "next/link";

export default function ProjectsPage() {
  return (
    <PageShell>
      <PageHeader>
        <h1 className="text-lg font-semibold tracking-tight text-heading">
          Projects
        </h1>
        <div className="ml-auto">
          <Link href="/projects/new" className={headerButtonStyles("blue")}>
            <Plus className="h-3.5 w-3.5" />
            Create Project
          </Link>
        </div>
      </PageHeader>

      <div className="flex-1 overflow-y-auto">
        <div className="p-4">
          <ProjectsTab />
        </div>
      </div>
    </PageShell>
  );
}
