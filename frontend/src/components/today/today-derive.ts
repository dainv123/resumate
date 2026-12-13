/**
 * Pure derive helpers for Today dashboard. No API calls / no copy strings.
 * Components translate via useLanguage().t() using kinds + names below.
 */

import type { JobApplicationStage } from "@/lib/job-applications";

export type TodayCv = {
  id: string;
  originalFileName: string;
  isTailored: boolean;
  originalCvId?: string | null;
  jobDescriptionId?: string | null;
  tailoredForJob?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type TodayProject = {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
};

export type TodayJobDescription = {
  id: string;
  title: string;
  company?: string | null;
};

export type TodayApplication = {
  id: string;
  title: string;
  company?: string | null;
  stage: JobApplicationStage;
  jobDescriptionId?: string | null;
  cvId?: string | null;
  appliedAt: string;
  updatedAt: string;
};

export type NextActionKind = "upload-cv" | "add-project" | "tailor" | "continue";

export type NextAction = {
  kind: NextActionKind;
  href: string;
  /** Optional hero subtitle (e.g. company · role for continue). */
  meta?: string | null;
};

export type TodayKpis = {
  cvs: number;
  projects: number;
  tailored: number;
};

export type TimelineKind = "cv-updated" | "project-added" | "cv-tailored";

export type TimelineItem = {
  id: string;
  kind: TimelineKind;
  name: string;
  href: string;
  at: string;
};

export type AppliedWeekItem = {
  id: string;
  title: string;
  company?: string | null;
  stage: JobApplicationStage;
  href: string;
  at: string;
};

/** Maps next-action kind → locale key under `today.hero.*` */
export const NEXT_ACTION_I18N: Record<
  NextActionKind,
  "uploadCv" | "addProject" | "tailor" | "continue"
> = {
  "upload-cv": "uploadCv",
  "add-project": "addProject",
  tailor: "tailor",
  continue: "continue",
};

/** Maps timeline kind → locale key under `today.timeline.*` */
export const TIMELINE_I18N: Record<
  TimelineKind,
  "cvUpdated" | "projectAdded" | "cvTailored"
> = {
  "cv-updated": "cvUpdated",
  "project-added": "projectAdded",
  "cv-tailored": "cvTailored",
};

function startOfLocalDay(d = new Date()): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function daysAgo(n: number): Date {
  const d = startOfLocalDay();
  d.setDate(d.getDate() - n);
  return d;
}

function isSameLocalDay(iso: string, day: Date): boolean {
  const t = new Date(iso);
  return (
    t.getFullYear() === day.getFullYear() &&
    t.getMonth() === day.getMonth() &&
    t.getDate() === day.getDate()
  );
}

function inLastDays(iso: string, n: number): boolean {
  const t = new Date(iso).getTime();
  return t >= daysAgo(n).getTime();
}

export function formatJobMeta(input: {
  title?: string | null;
  company?: string | null;
}): string | null {
  const title = input.title?.trim() ?? "";
  const company = input.company?.trim() ?? "";
  if (title && company) return `${company} · ${title}`;
  if (title) return title;
  if (company) return company;
  return null;
}

export function jobTailorHref(input: {
  cvId?: string | null;
  jobDescriptionId?: string | null;
}): string {
  const params = new URLSearchParams();
  if (input.cvId) params.set("cvId", input.cvId);
  if (input.jobDescriptionId)
    params.set("jobDescriptionId", input.jobDescriptionId);
  const qs = params.toString();
  return qs ? `/dashboard/job-tailor?${qs}` : "/dashboard/job-tailor";
}

export function deriveNextAction(
  cvs: TodayCv[],
  projects: TodayProject[],
  jobDescriptions: TodayJobDescription[] = []
): NextAction {
  if (cvs.length === 0) {
    return { kind: "upload-cv", href: "/dashboard/cv" };
  }
  if (projects.length === 0) {
    return { kind: "add-project", href: "/dashboard/projects" };
  }
  const tailored = cvs.filter((c) => c.isTailored);
  if (tailored.length === 0) {
    return { kind: "tailor", href: "/dashboard/job-tailor" };
  }
  const latest = [...tailored].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  )[0];
  const sourceCvId = latest.originalCvId || latest.id;
  const jdId = latest.jobDescriptionId ?? null;
  const jd = jdId
    ? jobDescriptions.find((item) => item.id === jdId)
    : undefined;
  const meta =
    formatJobMeta({ title: jd?.title, company: jd?.company }) ||
    (latest.tailoredForJob?.trim()
      ? latest.tailoredForJob.trim().slice(0, 80)
      : null);

  return {
    kind: "continue",
    href: jobTailorHref({
      cvId: sourceCvId,
      jobDescriptionId: jdId,
    }),
    meta,
  };
}

export function deriveKpis(
  cvs: TodayCv[],
  projects: TodayProject[]
): TodayKpis {
  return {
    cvs: cvs.length,
    projects: projects.length,
    tailored: cvs.filter((c) => c.isTailored).length,
  };
}

export function deriveTimeline(
  cvs: TodayCv[],
  projects: TodayProject[],
  max = 8
): TimelineItem[] {
  const today = startOfLocalDay();
  const items: TimelineItem[] = [];

  for (const cv of cvs) {
    if (cv.isTailored && isSameLocalDay(cv.createdAt, today)) {
      items.push({
        id: `tailor-${cv.id}`,
        kind: "cv-tailored",
        name: cv.originalFileName,
        href: jobTailorHref({
          cvId: cv.originalCvId || cv.id,
          jobDescriptionId: cv.jobDescriptionId,
        }),
        at: cv.createdAt,
      });
    } else if (isSameLocalDay(cv.updatedAt, today)) {
      items.push({
        id: `cv-${cv.id}`,
        kind: "cv-updated",
        name: cv.originalFileName,
        href: `/dashboard/cv/${cv.id}`,
        at: cv.updatedAt,
      });
    }
  }

  for (const project of projects) {
    if (isSameLocalDay(project.createdAt, today)) {
      items.push({
        id: `project-${project.id}`,
        kind: "project-added",
        name: project.name,
        href: "/dashboard/projects",
        at: project.createdAt,
      });
    }
  }

  return items
    .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())
    .slice(0, max);
}

/** CRM applications applied/updated in the last 7 days. */
export function deriveAppliedThisWeek(
  applications: TodayApplication[]
): AppliedWeekItem[] {
  return applications
    .filter(
      (app) =>
        inLastDays(app.appliedAt, 7) || inLastDays(app.updatedAt, 7)
    )
    .sort(
      (a, b) =>
        new Date(b.appliedAt).getTime() - new Date(a.appliedAt).getTime()
    )
    .map((app) => ({
      id: app.id,
      title: app.title,
      company: app.company,
      stage: app.stage,
      href: jobTailorHref({
        cvId: app.cvId,
        jobDescriptionId: app.jobDescriptionId,
      }),
      at: app.appliedAt,
    }));
}

export function weekRangeIso(now = new Date()): { from: string; to: string } {
  const from = daysAgo(7);
  return { from: from.toISOString(), to: now.toISOString() };
}
