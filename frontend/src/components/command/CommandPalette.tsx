"use client";

/**
 * Data sources (READ-ONLY — do not modify):
 * - useCvsPaginated — frontend/src/hooks/useCvs.ts
 * - useQuery(["projects"], projectsApi.getUserProjects) — frontend/src/lib/projects.ts
 * - useTheme().setTheme — frontend/src/contexts/ThemeContext.tsx
 * - PRIMARY_NAV / SECONDARY_NAV — frontend/src/components/layout/nav-config.ts (import only)
 */

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Bell,
  Briefcase,
  FileText,
  FolderKanban,
  Moon,
  Plus,
  Sun,
  Laptop,
} from "lucide-react";
import { useCvsPaginated } from "@/hooks/useCvs";
import { projectsApi } from "@/lib/projects";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTheme } from "@/contexts/ThemeContext";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import {
  PRIMARY_NAV,
  SECONDARY_NAV,
  THEME_PREFERENCE_KEY,
  type ThemePreference,
} from "@/components/layout/nav-config";
import { prefetchNavRoute } from "@/components/layout/prefetch-nav";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "./ui-command";
import {
  filterCvs,
  filterProjects,
  filterTailoredJobs,
  normalizeQuery,
} from "./command-search";

type CommandPaletteProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

function applyThemePreference(
  preference: ThemePreference,
  setTheme: (t: "light" | "dark") => void
) {
  localStorage.setItem(THEME_PREFERENCE_KEY, preference);
  if (preference === "system") {
    const dark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    setTheme(dark ? "dark" : "light");
    return;
  }
  setTheme(preference);
}

const CREATE_ACTIONS = [
  {
    id: "new-job",
    labelKey: "commandPalette.create.newJob",
    href: "/dashboard/job-tailor",
  },
  {
    id: "new-cv",
    labelKey: "commandPalette.create.newCv",
    href: "/dashboard/cv",
  },
  {
    id: "new-project",
    labelKey: "commandPalette.create.newProject",
    href: "/dashboard/projects",
  },
  {
    id: "new-prep",
    labelKey: "commandPalette.create.newPrep",
    href: "/dashboard/interview-prep",
  },
] as const;

export default function CommandPalette({
  open,
  onOpenChange,
}: CommandPaletteProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { t } = useLanguage();
  const { setTheme } = useTheme();
  const [query, setQuery] = useState("");
  const [deferredQuery, setDeferredQuery] = useState("");

  const {
    data: cvsData,
    isLoading: cvsLoading,
    isError: cvsError,
    refetch: refetchCvs,
  } = useCvsPaginated(
    {
      limit: 50,
      sortBy: "updatedAt",
      sortOrder: "DESC",
    },
    { enabled: open }
  );

  const {
    data: projects = [],
    isLoading: projectsLoading,
    isError: projectsError,
    refetch: refetchProjects,
  } = useQuery({
    queryKey: ["projects"],
    queryFn: projectsApi.getUserProjects,
    enabled: open,
  });

  const cvs = useMemo(() => cvsData?.data ?? [], [cvsData]);
  const isLoading = cvsLoading || projectsLoading;
  const isError = cvsError || projectsError;
  const q = normalizeQuery(deferredQuery);
  const searching = q.length > 0;

  const jobHits = useMemo(
    () => (searching ? filterTailoredJobs(cvs, q) : []),
    [cvs, q, searching]
  );
  const cvHits = useMemo(
    () => (searching ? filterCvs(cvs, q) : []),
    [cvs, q, searching]
  );
  const projectHits = useMemo(
    () => (searching ? filterProjects(projects, q) : []),
    [projects, q, searching]
  );

  const noResults =
    searching &&
    !isLoading &&
    jobHits.length === 0 &&
    cvHits.length === 0 &&
    projectHits.length === 0;

  useEffect(() => {
    if (!open) {
      setQuery("");
      setDeferredQuery("");
      return;
    }
    const timer = window.setTimeout(() => setDeferredQuery(query), 150);
    return () => window.clearTimeout(timer);
  }, [query, open]);

  const go = (href: string) => {
    prefetchNavRoute(queryClient, href);
    onOpenChange(false);
    router.push(href);
  };

  const setThemeAction = (preference: ThemePreference) => {
    applyThemePreference(preference, setTheme);
    const label = t(`commandPalette.theme.${preference}`);
    toast(t("commandPalette.theme.toast", { label }));
    onOpenChange(false);
  };

  const retry = () => {
    void refetchCvs();
    void refetchProjects();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        aria-label={t("commandPalette.ariaLabel")}
        className={cn(
          "overflow-hidden p-0 gap-0 max-w-lg w-[calc(100%-2rem)] sm:w-full",
          "[&>button]:hidden"
        )}
      >
        <Command shouldFilter={false} className="rounded-lg border-0">
          <CommandInput
            placeholder={t("commandPalette.placeholder")}
            value={query}
            onValueChange={setQuery}
            autoFocus
          />

          {isError && (
            <div
              role="alert"
              className="mx-2 mt-2 flex flex-col gap-2 rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 sm:flex-row sm:items-center sm:justify-between"
            >
              <p className="text-body-sm text-foreground">
                {t("commandPalette.error")}
              </p>
              <Button type="button" variant="outline" size="sm" onClick={retry}>
                {t("commandPalette.retry")}
              </Button>
            </div>
          )}

          <CommandList>
            {!searching && (
              <>
                <CommandGroup heading={t("commandPalette.groups.navigation")}>
                  {[...PRIMARY_NAV, ...SECONDARY_NAV].map(
                    (item) => {
                      const Icon = item.icon;
                      return (
                        <CommandItem
                          key={item.id}
                          value={`nav-${item.id}`}
                          onSelect={() => go(item.href)}
                        >
                          <Icon />
                          <span>{t(item.labelKey)}</span>
                        </CommandItem>
                      );
                    }
                  )}
                  <CommandItem
                    value="nav-notifications"
                    onSelect={() => go("/dashboard/notifications")}
                  >
                    <Bell />
                    <span>{t("shell.notifications.pageTitle")}</span>
                  </CommandItem>
                </CommandGroup>

                <CommandSeparator />

                <CommandGroup heading={t("commandPalette.groups.create")}>
                  {CREATE_ACTIONS.map((action) => (
                    <CommandItem
                      key={action.id}
                      value={`create-${action.id}`}
                      onSelect={() => go(action.href)}
                    >
                      <Plus />
                      <span>{t(action.labelKey)}</span>
                    </CommandItem>
                  ))}
                </CommandGroup>

                <CommandSeparator />

                <CommandGroup heading={t("commandPalette.groups.theme")}>
                  <CommandItem
                    value="theme-light"
                    onSelect={() => setThemeAction("light")}
                  >
                    <Sun />
                    <span>{t("commandPalette.theme.light")}</span>
                  </CommandItem>
                  <CommandItem
                    value="theme-dark"
                    onSelect={() => setThemeAction("dark")}
                  >
                    <Moon />
                    <span>{t("commandPalette.theme.dark")}</span>
                  </CommandItem>
                  <CommandItem
                    value="theme-system"
                    onSelect={() => setThemeAction("system")}
                  >
                    <Laptop />
                    <span>{t("commandPalette.theme.system")}</span>
                  </CommandItem>
                </CommandGroup>

                {isLoading && (
                  <div className="space-y-2 p-2" aria-hidden>
                    <Skeleton className="h-8 w-full" />
                    <Skeleton className="h-8 w-full" />
                    <Skeleton className="h-8 w-full" />
                    <Skeleton className="h-8 w-full" />
                  </div>
                )}
              </>
            )}

            {searching && (
              <>
                {isLoading && (
                  <div className="space-y-2 p-2" aria-hidden>
                    <Skeleton className="h-8 w-full" />
                    <Skeleton className="h-8 w-full" />
                    <Skeleton className="h-8 w-full" />
                    <Skeleton className="h-8 w-full" />
                    <Skeleton className="h-8 w-full" />
                    <Skeleton className="h-8 w-full" />
                  </div>
                )}

                {!isLoading && jobHits.length > 0 && (
                  <CommandGroup heading={t("commandPalette.groups.jobs")}>
                    {jobHits.map((cv) => (
                      <CommandItem
                        key={`job-${cv.id}`}
                        value={`job-${cv.id}-${cv.originalFileName}`}
                        onSelect={() =>
                          go(`/dashboard/job-tailor?cvId=${cv.id}`)
                        }
                      >
                        <Briefcase />
                        <span className="truncate">
                          {t("commandPalette.tailoredRow", {
                            name: cv.originalFileName,
                          })}
                        </span>
                      </CommandItem>
                    ))}
                  </CommandGroup>
                )}

                {!isLoading && cvHits.length > 0 && (
                  <CommandGroup heading={t("commandPalette.groups.cvs")}>
                    {cvHits.map((cv) => (
                      <CommandItem
                        key={`cv-${cv.id}`}
                        value={`cv-${cv.id}-${cv.originalFileName}`}
                        onSelect={() => go(`/dashboard/cv/${cv.id}`)}
                      >
                        <FileText />
                        <div className="flex min-w-0 flex-col">
                          <span className="truncate">{cv.originalFileName}</span>
                          <span className="text-caption text-muted-foreground">
                            {t("commandPalette.version", {
                              version: cv.version,
                            })}
                          </span>
                        </div>
                      </CommandItem>
                    ))}
                  </CommandGroup>
                )}

                {!isLoading && projectHits.length > 0 && (
                  <CommandGroup heading={t("commandPalette.groups.projects")}>
                    {projectHits.map((project) => (
                      <CommandItem
                        key={`project-${project.id}`}
                        value={`project-${project.id}-${project.name}`}
                        onSelect={() => go("/dashboard/projects")}
                      >
                        <FolderKanban />
                        <div className="flex min-w-0 flex-col">
                          <span className="truncate">{project.name}</span>
                          <span className="text-caption text-muted-foreground truncate">
                            {project.role}
                          </span>
                        </div>
                      </CommandItem>
                    ))}
                  </CommandGroup>
                )}

                {noResults && (
                  <CommandEmpty>{t("commandPalette.noResults")}</CommandEmpty>
                )}

                <CommandSeparator />

                <CommandGroup heading={t("commandPalette.groups.create")}>
                  {CREATE_ACTIONS.map((action) => (
                    <CommandItem
                      key={`search-create-${action.id}`}
                      value={`search-create-${action.id}`}
                      onSelect={() => go(action.href)}
                    >
                      <Plus />
                      <span>{t(action.labelKey)}</span>
                    </CommandItem>
                  ))}
                </CommandGroup>
              </>
            )}
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  );
}
