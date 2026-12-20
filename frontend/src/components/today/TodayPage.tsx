"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useCvsPaginated } from "@/hooks/useCvs";
import { useLanguage } from "@/contexts/LanguageContext";
import { cvApi } from "@/lib/cv";
import { jobApplicationsApi } from "@/lib/job-applications";
import { projectsApi } from "@/lib/projects";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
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
  weekRangeIso,
  type TodayApplication,
  type TodayCv,
  type TodayJobDescription,
  type TodayProject,
} from "./today-derive";

function mapCv(cv: {
  id: string;
  originalFileName: string;
  isTailored: boolean;
  originalCvId?: string | null;
  jobDescriptionId?: string | null;
  tailoredForJob?: string | null;
  createdAt: string;
  updatedAt: string;
}): TodayCv {
  return {
    id: cv.id,
    originalFileName: cv.originalFileName,
    isTailored: cv.isTailored,
    originalCvId: cv.originalCvId,
    jobDescriptionId: cv.jobDescriptionId,
    tailoredForJob: cv.tailoredForJob,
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
      <Card>
        <CardHeader>
          <Skeleton className="h-7 w-48" />
          <Skeleton className="h-4 w-72" />
        </CardHeader>
      </Card>
      <div className="grid gap-4 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Card key={i}>
            <CardHeader>
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-7 w-10" />
            </CardHeader>
          </Card>
        ))}
      </div>
      <div className="grid gap-6 xl:grid-cols-[2fr_1fr]">
        <Card>
          <CardHeader>
            <Skeleton className="h-5 w-24" />
          </CardHeader>
          <CardContent className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <Skeleton className="h-5 w-36" />
          </CardHeader>
          <CardContent className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function TodayPage() {
  const { t } = useLanguage();
  const weekRange = useMemo(() => weekRangeIso(), []);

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

  const {
    data: jobDescriptionsRaw,
    isLoading: jdsLoading,
    isError: jdsError,
    refetch: refetchJds,
  } = useQuery({
    queryKey: ["job-descriptions"],
    queryFn: () => cvApi.listJobDescriptions(),
    staleTime: 5 * 60 * 1000,
  });

  const {
    data: applicationsRaw,
    isLoading: appsLoading,
    isError: appsError,
    refetch: refetchApps,
  } = useQuery({
    queryKey: ["job-applications", "today-week", weekRange.from],
    queryFn: () =>
      jobApplicationsApi.list({
        from: weekRange.from,
        to: weekRange.to,
        limit: 50,
      }),
    staleTime: 60 * 1000,
  });

  const cvs = (cvsData?.data ?? []).map(mapCv);
  const projects = (projectsRaw ?? []).map(mapProject);
  const jobDescriptions: TodayJobDescription[] = (jobDescriptionsRaw ?? []).map(
    (jd) => ({
      id: jd.id,
      title: jd.title,
      company: jd.company,
    })
  );
  const applications: TodayApplication[] = (applicationsRaw ?? []).map(
    (app) => ({
      id: app.id,
      title: app.title,
      company: app.company,
      stage: app.stage,
      jobDescriptionId: app.jobDescriptionId,
      cvId: app.cvId,
      appliedAt: app.appliedAt,
      updatedAt: app.updatedAt,
    })
  );

  const isLoading =
    (cvsLoading && !cvsData) ||
    (projectsLoading && projectsRaw === undefined) ||
    (jdsLoading && jobDescriptionsRaw === undefined) ||
    (appsLoading && applicationsRaw === undefined);
  const isError = cvsError || projectsError || jdsError || appsError;

  const handleRetry = () => {
    if (cvsError) void refetchCvs();
    if (projectsError) void refetchProjects();
    if (jdsError) void refetchJds();
    if (appsError) void refetchApps();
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
  const action = deriveNextAction(cvs, projects, jobDescriptions);
  const kpis = deriveKpis(cvs, projects);
  const timeline = deriveTimeline(cvs, projects);
  const applied = deriveAppliedThisWeek(applications);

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
            <div className="min-w-0 space-y-6">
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
