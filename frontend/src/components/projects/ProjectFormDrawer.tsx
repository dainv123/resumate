"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, X } from "lucide-react";
import type { CV } from "@/lib/cv";
import type {
  CreateProjectData,
  Project,
  UpdateProjectData,
} from "@/lib/projects";
import { useLanguage } from "@/contexts/LanguageContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Input";
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import ProjectLinkedCvsField from "./ProjectLinkedCvsField";

const projectSchema = z.object({
  name: z.string().min(1),
  role: z.string().min(1),
  techStack: z.array(z.string()).min(1),
  description: z.string().min(10),
  results: z.string().optional(),
  demoLink: z.string().url().optional().or(z.literal("")),
  githubLink: z.string().url().optional().or(z.literal("")),
  imageUrl: z.string().url().optional().or(z.literal("")),
});

type ProjectFormData = z.infer<typeof projectSchema>;

export type ProjectFormSubmit = {
  data: CreateProjectData | UpdateProjectData;
  cvIds: string[];
};

type ProjectFormDrawerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  project?: Project | null;
  cvs: CV[];
  onSubmit: (payload: ProjectFormSubmit) => void;
  loading?: boolean;
};

export default function ProjectFormDrawer({
  open,
  onOpenChange,
  project,
  cvs,
  onSubmit,
  loading,
}: ProjectFormDrawerProps) {
  const { t } = useLanguage();
  const [techStack, setTechStack] = useState<string[]>(
    project?.techStack ?? []
  );
  const [newTech, setNewTech] = useState("");
  const [cvIds, setCvIds] = useState<string[]>(project?.cvIds ?? []);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    reset,
  } = useForm<ProjectFormData>({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      name: "",
      role: "",
      techStack: [],
      description: "",
      results: "",
      demoLink: "",
      githubLink: "",
      imageUrl: "",
    },
  });

  useEffect(() => {
    if (!open) return;
    const stack = project?.techStack ?? [];
    setTechStack(stack);
    setNewTech("");
    setCvIds(project?.cvIds ?? []);
    reset({
      name: project?.name ?? "",
      role: project?.role ?? "",
      techStack: stack,
      description: project?.description ?? "",
      results: project?.results ?? "",
      demoLink: project?.demoLink ?? "",
      githubLink: project?.githubLink ?? "",
      imageUrl: project?.imageUrl ?? "",
    });
  }, [open, project, reset]);

  useEffect(() => {
    setValue("techStack", techStack);
  }, [techStack, setValue]);

  const addTech = () => {
    const value = newTech.trim();
    if (!value || techStack.includes(value)) return;
    const next = [...techStack, value];
    setTechStack(next);
    setValue("techStack", next);
    setNewTech("");
  };

  const removeTech = (tech: string) => {
    const next = techStack.filter((item) => item !== tech);
    setTechStack(next);
    setValue("techStack", next);
  };

  const handleFormSubmit = (data: ProjectFormData) => {
    onSubmit({
      data: {
        ...data,
        techStack,
        demoLink: data.demoLink || undefined,
        githubLink: data.githubLink || undefined,
        imageUrl: data.imageUrl || undefined,
        results: data.results || undefined,
      },
      cvIds,
    });
  };

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="flex max-h-[90vh] w-full flex-col">
        <DrawerHeader>
          <DrawerTitle>
            {project
              ? t("projectsGrid.sheet.editTitle")
              : t("projectsGrid.sheet.addTitle")}
          </DrawerTitle>
        </DrawerHeader>

        <form
          id="project-form"
          onSubmit={handleSubmit(handleFormSubmit)}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 pb-2">
            <Input
              {...register("name")}
              label={t("projectsGrid.form.name")}
              placeholder={t("projectsGrid.form.namePlaceholder")}
              error={errors.name?.message}
              required
            />
            <Input
              {...register("role")}
              label={t("projectsGrid.form.role")}
              placeholder={t("projectsGrid.form.rolePlaceholder")}
              error={errors.role?.message}
              required
            />

            <div className="space-y-2">
              <p className="text-sm font-medium text-foreground">
                {t("projectsGrid.form.techStack")}
                <span className="ml-1 text-destructive">*</span>
              </p>
              <div className="flex flex-wrap gap-1.5">
                {techStack.map((tech) => (
                  <Badge key={tech} variant="info" className="gap-1 pr-1">
                    {tech}
                    <button
                      type="button"
                      onClick={() => removeTech(tech)}
                      className="rounded-full p-0.5 text-inherit hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      aria-label={tech}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
              <div className="flex gap-2">
                <Input
                  value={newTech}
                  onChange={(e) => setNewTech(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addTech();
                    }
                  }}
                  placeholder={t("projectsGrid.form.techPlaceholder")}
                />
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={addTech}
                >
                  <Plus className="h-4 w-4" aria-hidden />
                  {t("projectsGrid.form.addTech")}
                </Button>
              </div>
              {errors.techStack ? (
                <p className="text-sm text-destructive">
                  {errors.techStack.message}
                </p>
              ) : null}
            </div>

            <Textarea
              {...register("description")}
              label={t("projectsGrid.form.description")}
              placeholder={t("projectsGrid.form.descriptionPlaceholder")}
              rows={3}
              error={errors.description?.message}
              required
            />
            <Textarea
              {...register("results")}
              label={t("projectsGrid.form.results")}
              placeholder={t("projectsGrid.form.resultsPlaceholder")}
              rows={2}
              error={errors.results?.message}
            />
            <Input
              {...register("demoLink")}
              type="url"
              label={t("projectsGrid.form.demoLink")}
              placeholder={t("projectsGrid.form.demoLinkPlaceholder")}
              error={errors.demoLink?.message}
            />
            <Input
              {...register("githubLink")}
              type="url"
              label={t("projectsGrid.form.githubLink")}
              placeholder={t("projectsGrid.form.githubLinkPlaceholder")}
              error={errors.githubLink?.message}
            />
            <Input
              {...register("imageUrl")}
              type="url"
              label={t("projectsGrid.form.imageUrl")}
              placeholder={t("projectsGrid.form.imageUrlPlaceholder")}
              error={errors.imageUrl?.message}
            />

            <div className="space-y-1 border-t border-border pt-4">
              <p className="text-caption text-muted-foreground">
                {t("projectsGrid.form.linkedHint")}
              </p>
              <ProjectLinkedCvsField
                cvs={cvs}
                selectedIds={cvIds}
                onChange={setCvIds}
                disabled={loading}
                maxHeightClass="max-h-40"
              />
            </div>
          </div>

          <DrawerFooter className="flex-row justify-end gap-2 sm:flex-row">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              {t("projectsGrid.sheet.cancel")}
            </Button>
            <Button type="submit" variant="primary" loading={loading}>
              {t("projectsGrid.sheet.save")}
            </Button>
          </DrawerFooter>
        </form>
      </DrawerContent>
    </Drawer>
  );
}
