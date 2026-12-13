"use client";

import { useQuery } from "@tanstack/react-query";
import { useCvsPaginated } from "@/hooks/useCvs";
import { useLanguage } from "@/contexts/LanguageContext";
import { projectsApi } from "@/lib/projects";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/skeleton";
import AppliedThisWeek from "./AppliedThisWeek";
import TodayEmpty from "./TodayEmpty";
import TodayHero from "./TodayHero";
import TodayKpiStrip from "./TodayKpiStrip";
import TodayTimeline from "./TodayTimeline";
import {
  deriveAppliedThisWeek,
  deriveKpis,
  deriveNextAction,
  deriveTimeline,
  type TodayCv,
  type TodayProject,
} from "./today-derive";

function mapCv(cv: {
  id: string;
  originalFileName: string;
  isTailored: boolean;
  createdAt: string;
  updatedAt: string;
}): TodayCv {
  return {
    id: cv.id,
    originalFileName: cv.originalFileName,
    isTailored: cv.isTailored,
    createdAt: cv.createdAt,
    updatedAt: cv.updatedAt,
  };
}

function mapProject(p: {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}): TodayProject {
  return {
    id: p.id,
    name: p.name,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
  };
}

function TodaySkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading Today">
      <Skeleton className="h-28 w-full rounded-md" />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Skeleton className="h-20 rounded-md" />
        <Skeleton className="h-20 rounded-md" />
        <Skeleton className="h-20 rounded-md" />
      </div>
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[2fr_1fr]">
        <div className="space-y-3 rounded-md border border-border p-4">
          <Skeleton className="h-5 w-24" />
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </div>
        <div className="space-y-3 rounded-md border border-border p-4">
          <Skeleton className="h-5 w-36" />
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function TodayPage() {
  const { t } = useLanguage();
  const {
    data: cvsData,
    isLoading: cvsLoading,
    isError: cvsError,
    refetch: refetchCvs,
  } = useCvsPaginated({
    limit: 50,
    sortBy: "updatedAt",
    sortOrder: "DESC",
  });

  const {
    data: projectsRaw,
    isLoading: projectsLoading,
    isError: projectsError,
    refetch: refetchProjects,
  } = useQuery({
    queryKey: ["projects"],
    queryFn: projectsApi.getUserProjects,
    staleTime: 5 * 60 * 1000,
  });

  const cvs = (cvsData?.data ?? []).map(mapCv);
  const projects = (projectsRaw ?? []).map(mapProject);
  const isLoading = cvsLoading || projectsLoading;
  const isError = cvsError || projectsError;

  const handleRetry = () => {
    if (cvsError) void refetchCvs();
    if (projectsError) void refetchProjects();
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        {isError ? (
          <div className="flex items-center justify-between gap-3 rounded-md border border-destructive/40 bg-card px-4 py-3">
            <p className="text-body-sm text-foreground">{t("today.error")}</p>
            <Button variant="outline" size="sm" onClick={handleRetry}>
              {t("today.retry")}
            </Button>
          </div>
        ) : null}
        <TodaySkeleton />
      </div>
    );
  }

  const empty = cvs.length === 0 && projects.length === 0;
  const action = deriveNextAction(cvs, projects);
  const kpis = deriveKpis(cvs, projects);
  const timeline = deriveTimeline(cvs, projects);
  const applied = deriveAppliedThisWeek(cvs);

  return (
    <div className="space-y-6">
      {isError ? (
        <div className="flex items-center justify-between gap-3 rounded-md border border-destructive/40 bg-card px-4 py-3">
          <p className="text-body-sm text-foreground">{t("today.error")}</p>
          <Button variant="outline" size="sm" onClick={handleRetry}>
            {t("today.retry")}
          </Button>
        </div>
      ) : null}

      {empty ? (
        <TodayEmpty />
      ) : (
        <>
          <TodayHero action={action} />
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-[2fr_1fr]">
            <div className="space-y-6 min-w-0">
              <TodayKpiStrip kpis={kpis} />
              <TodayTimeline items={timeline} />
            </div>
            <AppliedThisWeek items={applied} className="min-w-0 xl:self-start" />
          </div>
        </>
      )}
    </div>
  );
}
