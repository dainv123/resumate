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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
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
    <Card className="overflow-hidden shadow-none">
      <div className="flex items-center gap-3 bg-muted/60 px-3 py-3">
        <Avatar className="size-10 shrink-0 rounded-md border border-border bg-background">
          {hasCover ? (
            <AvatarImage src={project.imageUrl} alt="" className="rounded-md" />
          ) : null}
          <AvatarFallback className="rounded-md text-xs font-semibold">
            {projectCoverLetter(project.name)}
          </AvatarFallback>
        </Avatar>
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
          <FolderKanban
            className="size-4 shrink-0 text-muted-foreground"
            aria-hidden
          />
          <Badge
            variant={linkedCount > 0 ? "info" : "outline"}
            icon={LinkedIcon}
            className={linkedCount > 0 ? undefined : "bg-background"}
          >
            {linkedCount > 0
              ? t("projectsGrid.linked", { count: linkedCount })
              : t("projectsGrid.notLinked")}
          </Badge>
        </div>
      </div>

      <CardContent className="space-y-2 p-3">
        <div className="min-w-0 space-y-1">
          <TruncatedTooltip
            as="h3"
            text={project.name}
            className="text-sm font-semibold text-foreground"
          />
          <TruncatedTooltip
            as="p"
            text={project.role}
            className="text-xs text-muted-foreground"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {techVisible.length === 0 ? (
            <span className="text-xs text-muted-foreground">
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
                <span className="text-xs text-muted-foreground">
                  {t("projectsGrid.techOverflow", { count: techOverflow })}
                </span>
              ) : null}
            </>
          )}
        </div>

        {nameVisible.length > 0 ? (
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <FileText className="size-3.5 shrink-0" aria-hidden />
            <span className="min-w-0 truncate">
              {nameVisible.map((cv) => cv.originalFileName).join(", ")}
              {nameOverflow > 0
                ? ` ${t("projectsGrid.techOverflow", { count: nameOverflow })}`
                : null}
            </span>
          </p>
        ) : null}
      </CardContent>

      <CardFooter className="justify-between gap-2 p-3 pt-0">
        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onEdit(project)}
          >
            {t("projectsGrid.edit")}
          </Button>
          {showDemo ? (
            <Button asChild variant="outline" size="icon-sm">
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
            <Button asChild variant="outline" size="icon-sm">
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
              variant="outline"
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
