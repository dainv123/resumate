"use client";

import type { CV } from "@/lib/cv";
import type { Project } from "@/lib/projects";
import { useLanguage } from "@/contexts/LanguageContext";
import { Skeleton } from "@/components/ui/skeleton";
import ProjectGridCard from "./ProjectGridCard";

type ProjectsGridProps = {
  projects: Project[];
  cvs: CV[];
  loading?: boolean;
  onEdit: (project: Project) => void;
  onDelete: (project: Project) => void;
  onManageCvs: (project: Project) => void;
};

export default function ProjectsGrid({
  projects,
  cvs,
  loading,
  onEdit,
  onDelete,
  onManageCvs,
}: ProjectsGridProps) {
  const { t } = useLanguage();

  if (loading) {
    return (
      <div
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
        aria-busy="true"
        aria-label={t("projectsGrid.title")}
      >
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="overflow-hidden rounded-xl border border-border"
          >
            <div className="flex items-center gap-3 bg-muted/60 px-3 py-3">
              <Skeleton className="size-10 rounded-md" />
              <Skeleton className="h-5 w-24 rounded-full" />
            </div>
            <div className="space-y-2 p-3">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
              <div className="flex gap-1.5">
                <Skeleton className="h-5 w-12 rounded-full" />
                <Skeleton className="h-5 w-14 rounded-full" />
              </div>
            </div>
            <div className="flex justify-between p-3 pt-0">
              <Skeleton className="h-8 w-16" />
              <Skeleton className="size-8" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {projects.map((project) => (
        <ProjectGridCard
          key={project.id}
          project={project}
          cvs={cvs}
          onEdit={onEdit}
          onDelete={onDelete}
          onManageCvs={onManageCvs}
        />
      ))}
    </div>
  );
}
