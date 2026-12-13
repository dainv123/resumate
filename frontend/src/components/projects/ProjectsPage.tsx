"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type {
  CreateProjectData,
  Project,
  UpdateProjectData,
} from "@/lib/projects";
import { projectsApi } from "@/lib/projects";
import { useCvsPaginated } from "@/hooks/useCvs";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/Button";
import ProjectCvsDrawer from "./ProjectCvsDrawer";
import ProjectDeleteDialog from "./ProjectDeleteDialog";
import ProjectFormDrawer, {
  type ProjectFormSubmit,
} from "./ProjectFormDrawer";
import ProjectsEmpty from "./ProjectsEmpty";
import ProjectsGrid from "./ProjectsGrid";
import ProjectsToolbar from "./ProjectsToolbar";
import { filterProjects } from "./projects-derive";

async function syncProjectCvs(
  projectId: string,
  currentIds: string[],
  nextIds: string[]
) {
  const toAdd = nextIds.filter((id) => !currentIds.includes(id));
  const toRemove = currentIds.filter((id) => !nextIds.includes(id));
  for (const cvId of toAdd) {
    await projectsApi.addProjectToCv(projectId, cvId);
  }
  for (const cvId of toRemove) {
    await projectsApi.removeProjectFromCv(projectId, cvId);
  }
}

export default function ProjectsPage() {
  const { t } = useLanguage();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);
  const [deleting, setDeleting] = useState<Project | null>(null);
  const [managing, setManaging] = useState<Project | null>(null);

  const {
    data: projects = [],
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["projects"],
    queryFn: projectsApi.getUserProjects,
  });

  const { data: cvsData } = useCvsPaginated({
    limit: 100,
    sortBy: "updatedAt",
    sortOrder: "DESC",
  });
  const cvs = cvsData?.data ?? [];

  const visible = useMemo(
    () => filterProjects(projects, search),
    [projects, search]
  );

  const saveMutation = useMutation({
    mutationFn: async ({
      data,
      cvIds,
      project,
    }: ProjectFormSubmit & { project: Project | null }) => {
      let projectId: string;
      let previousCvIds: string[] = [];
      if (project) {
        await projectsApi.updateProject(
          project.id,
          data as UpdateProjectData
        );
        projectId = project.id;
        previousCvIds = project.cvIds ?? [];
      } else {
        const created = await projectsApi.createProject(
          data as CreateProjectData
        );
        projectId = created.id;
        previousCvIds = created.cvIds ?? [];
      }
      await syncProjectCvs(projectId, previousCvIds, cvIds);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["projects"] });
      void queryClient.invalidateQueries({ queryKey: ["cvs"] });
      toast(t("projectsGrid.toast.saved"));
      setSheetOpen(false);
      setEditing(null);
    },
    onError: () => toast(t("projectsGrid.toast.saveFailed")),
  });

  const deleteMutation = useMutation({
    mutationFn: projectsApi.deleteProject,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["projects"] });
      toast(t("projectsGrid.toast.deleted"));
      setDeleting(null);
    },
    onError: () => toast(t("projectsGrid.toast.deleteFailed")),
  });

  const syncCvsMutation = useMutation({
    mutationFn: async ({
      project,
      newCvIds,
    }: {
      project: Project;
      newCvIds: string[];
    }) => {
      await syncProjectCvs(project.id, project.cvIds || [], newCvIds);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["projects"] });
      void queryClient.invalidateQueries({ queryKey: ["cvs"] });
      toast(t("projectsGrid.toast.cvsUpdated"));
      setManaging(null);
    },
    onError: () => toast(t("projectsGrid.toast.saveFailed")),
  });

  const openAdd = () => {
    setEditing(null);
    setSheetOpen(true);
  };

  const openEdit = (project: Project) => {
    setEditing(project);
    setSheetOpen(true);
  };

  const pageEmpty =
    !isLoading && !isError && projects.length === 0 && !search.trim();
  const filterEmpty =
    !isLoading && !isError && !pageEmpty && visible.length === 0;

  return (
    <div className="space-y-4">
      {isError ? (
        <div className="flex items-center justify-between gap-3 rounded-md border border-destructive/40 bg-card px-4 py-3">
          <p className="text-body-sm text-foreground">
            {t("projectsGrid.error")}
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void refetch()}
          >
            {t("projectsGrid.retry")}
          </Button>
        </div>
      ) : null}

      <ProjectsToolbar
        count={search.trim() ? visible.length : projects.length}
        search={search}
        onSearchChange={setSearch}
        onAdd={openAdd}
        disabled={isLoading}
      />

      {pageEmpty ? (
        <ProjectsEmpty onAdd={openAdd} />
      ) : filterEmpty ? (
        <div className="flex flex-col items-center gap-3 py-12 text-center">
          <p className="text-body text-foreground">
            {t("projectsGrid.filterEmpty.title")}
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setSearch("")}
          >
            {t("projectsGrid.filterEmpty.clear")}
          </Button>
        </div>
      ) : (
        <ProjectsGrid
          projects={visible}
          cvs={cvs}
          loading={isLoading}
          onEdit={openEdit}
          onDelete={setDeleting}
          onManageCvs={setManaging}
        />
      )}

      <ProjectFormDrawer
        open={sheetOpen}
        onOpenChange={(open) => {
          setSheetOpen(open);
          if (!open) setEditing(null);
        }}
        project={editing}
        cvs={cvs}
        onSubmit={(payload) =>
          saveMutation.mutate({ ...payload, project: editing })
        }
        loading={saveMutation.isPending}
      />

      <ProjectDeleteDialog
        open={deleting !== null}
        onOpenChange={(open) => {
          if (!open) setDeleting(null);
        }}
        loading={deleteMutation.isPending}
        onConfirm={() => {
          if (deleting) deleteMutation.mutate(deleting.id);
        }}
      />

      <ProjectCvsDrawer
        open={managing !== null}
        onOpenChange={(open) => {
          if (!open) setManaging(null);
        }}
        cvs={cvs}
        selectedCvIds={managing?.cvIds || []}
        onConfirm={(newCvIds) => {
          if (managing) {
            syncCvsMutation.mutate({ project: managing, newCvIds });
          }
        }}
        loading={syncCvsMutation.isPending}
      />
    </div>
  );
}
