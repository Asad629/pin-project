"use client";

import { useFollowedProjects } from "@/components/projects/hooks";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { Calendar, ChevronRight, FolderKanban } from "lucide-react";
import Link from "next/link";

const MAX_PROJECTS = 5;

export function YourProjects() {
  const { data, isLoading } = useFollowedProjects(MAX_PROJECTS);
  const projects = data?.data ?? [];
  const totalActive = data?.meta?.totalActive ?? projects.length;

  return (
    <section className="flex flex-col rounded-2xl border border-border/70 bg-surface">
      <div className="flex items-start gap-3 border-b border-border/60 px-6 py-5">
        <div className="shrink-0 rounded-xl bg-purple-500/10 p-2.5">
          <FolderKanban className="h-5 w-5 text-purple-600 dark:text-purple-400" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-semibold tracking-tight text-foreground">
              Your Projects
            </h2>
            {totalActive > 0 ? (
              <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-purple-500/15 px-1.5 py-0.5 text-[11px] font-semibold text-purple-700 dark:text-purple-300">
                {totalActive}
              </span>
            ) : null}
          </div>
          <p className="mt-1 text-xs text-muted-foreground/75">
            {projects.length === 0
              ? "Projects you follow will appear here."
              : `${totalActive} active project${totalActive === 1 ? "" : "s"} you're following`}
          </p>
        </div>
      </div>

      <div className="px-4 py-4">
        {isLoading ? (
          <div className="space-y-2">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-14 w-full rounded-lg" />
            ))}
          </div>
        ) : projects.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center text-muted-foreground/70">
            <div className="mb-3 rounded-2xl bg-muted p-3">
              <FolderKanban className="h-6 w-6" />
            </div>
            <p className="text-sm font-medium text-muted-foreground/80">
              No projects yet
            </p>
            <p className="mt-1 max-w-56 text-xs text-muted-foreground/65">
              You&apos;ll see projects here as you&apos;re added as a follower.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {projects.map((project) => {
              const total = project.totalPins ?? 0;
              const complete = project.totalCompletePins ?? 0;
              const progress =
                total === 0 ? 0 : Math.round((complete / total) * 100);
              return (
                <Link
                  key={project.id}
                  href={`/projects/${project.id}`}
                  className="flex items-center gap-3 rounded-lg border border-border/60 px-3 py-2 transition-colors hover:bg-muted/40"
                >
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium truncate">
                      {project.title}
                    </div>
                    <div className="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
                      <span>
                        {complete}/{total} pins
                      </span>
                      {project.targetDate ? (
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {new Date(project.targetDate).toLocaleDateString()}
                        </span>
                      ) : null}
                    </div>
                    <div className="mt-2 h-1.5 w-full rounded-full bg-muted overflow-hidden">
                      <div
                        className={cn(
                          "h-full rounded-full transition-all",
                          progress === 100 ? "bg-green-500" : "bg-purple-500",
                        )}
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground/70 shrink-0" />
                </Link>
              );
            })}
          </div>
        )}
      </div>

      {totalActive > 0 ? (
        <div className="shrink-0 border-t border-border/60 px-4 py-3">
          <Link
            href="/projects"
            className="flex items-center justify-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            View all projects
            <ChevronRight className="h-3 w-3" />
          </Link>
        </div>
      ) : null}
    </section>
  );
}
