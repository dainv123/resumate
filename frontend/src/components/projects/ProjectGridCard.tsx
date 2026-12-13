"use client";

import {
  ExternalLink,
  FileText,
  FolderKanban,
  Github,
  Link2,
  Link2Off,
  MoreHorizontal,
} from "lucide-react";
import type { CV } from "@/lib/cv";
import type { Project } from "@/lib/projects";
import { useLanguage } from "@/contexts/LanguageContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/Button";
import { Card, CardFooter, CardHeader } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { TruncatedTooltip } from "@/components/ui/truncated-tooltip";
import {
  isHttpUrl,
  linkedCvs,
  LINKED_NAME_LIMIT,
  projectCoverLetter,
  sliceTechTags,
} from "./projects-derive";

type ProjectGridCardProps = {
  project: Project;
  cvs: CV[];
  onEdit: (project: Project) => void;
  onDelete: (project: Project) => void;
  onManageCvs: (project: Project) => void;
};

export default function ProjectGridCard({
  project,
  cvs,
  onEdit,
  onDelete,
  onManageCvs,
}: ProjectGridCardProps) {
  const { t } = useLanguage();
  const hasCover = isHttpUrl(project.imageUrl);
  const { visible: techVisible, overflow: techOverflow } = sliceTechTags(
    project.techStack ?? []
  );
  const linked = linkedCvs(project, cvs);
  const linkedCount = project.cvIds?.length ?? 0;
  const nameVisible = linked.slice(0, LINKED_NAME_LIMIT);
  const nameOverflow = Math.max(0, linked.length - LINKED_NAME_LIMIT);
  const showDemo = isHttpUrl(project.demoLink);
  const showGithub = isHttpUrl(project.githubLink);
  const LinkedIcon = linkedCount > 0 ? Link2 : Link2Off;

  return (
    <Card className="flex h-full flex-col overflow-hidden shadow-none">
      <div className="relative flex aspect-[16/10] items-center justify-center border-b border-border bg-muted">
        {hasCover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={project.imageUrl}
            alt=""
            className="h-full w-full object-cover"
          />
        ) : (
          <span
            className="select-none text-display font-semibold tracking-tight text-muted-foreground/40"
            aria-hidden
          >
            {projectCoverLetter(project.name)}
          </span>
        )}
        <div className="absolute bottom-3 left-3 flex flex-wrap items-center gap-1.5">
          <Badge
            variant={linkedCount > 0 ? "info" : "outline"}
            icon={LinkedIcon}
            className={
              linkedCount > 0
                ? "shadow-sm"
                : "bg-background/90 backdrop-blur-sm"
            }
          >
            {linkedCount > 0
              ? t("projectsGrid.linked", { count: linkedCount })
              : t("projectsGrid.notLinked")}
          </Badge>
        </div>
        {!hasCover ? (
          <FolderKanban
            className="pointer-events-none absolute right-3 top-3 h-4 w-4 text-muted-foreground/50"
            aria-hidden
          />
        ) : null}
      </div>

      <CardHeader className="space-y-3 p-4">
        <div className="min-w-0 space-y-1">
          <TruncatedTooltip
            as="h3"
            text={project.name}
            className="text-h3 font-semibold text-foreground"
          />
          <TruncatedTooltip
            as="p"
            text={project.role}
            className="text-body-sm text-muted-foreground"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {techVisible.length === 0 ? (
            <span className="text-caption text-muted-foreground">
              {t("projectsGrid.noTech")}
            </span>
          ) : (
            <>
              {techVisible.map((tech) => (
                <Badge key={tech} variant="outline">
                  {tech}
                </Badge>
              ))}
              {techOverflow > 0 ? (
                <span className="text-caption text-muted-foreground">
                  {t("projectsGrid.techOverflow", { count: techOverflow })}
                </span>
              ) : null}
            </>
          )}
        </div>

        {nameVisible.length > 0 ? (
          <p className="flex items-center gap-1.5 text-caption text-muted-foreground">
            <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden />
            <span className="min-w-0 truncate">
              {nameVisible.map((cv) => cv.originalFileName).join(", ")}
              {nameOverflow > 0
                ? ` ${t("projectsGrid.techOverflow", { count: nameOverflow })}`
                : null}
            </span>
          </p>
        ) : null}
      </CardHeader>

      <CardFooter className="mt-auto justify-between gap-2 border-t border-border p-3">
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="table"
            onClick={() => onEdit(project)}
          >
            {t("projectsGrid.edit")}
          </Button>
          {showDemo ? (
            <Button asChild variant="table" size="icon-sm">
              <a
                href={project.demoLink}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t("projectsGrid.demo")}
              >
                <ExternalLink />
              </a>
            </Button>
          ) : null}
          {showGithub ? (
            <Button asChild variant="table" size="icon-sm">
              <a
                href={project.githubLink}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t("projectsGrid.github")}
              >
                <Github />
              </a>
            </Button>
          ) : null}
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="table"
              size="icon-sm"
              aria-label={t("projectsGrid.more")}
            >
              <MoreHorizontal />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onSelect={() => onManageCvs(project)}>
              {t("projectsGrid.manageCvs")}
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={() => onDelete(project)}
              className="text-destructive focus:text-destructive"
            >
              {t("projectsGrid.delete")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </CardFooter>
    </Card>
  );
}
