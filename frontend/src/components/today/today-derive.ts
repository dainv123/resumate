/**
 * Pure derive helpers for Today dashboard. No API calls / no copy strings.
 * Components translate via useLanguage().t() using kinds + names below.
 */

export type TodayCv = {
  id: string;
  originalFileName: string;
  isTailored: boolean;
  createdAt: string;
  updatedAt: string;
};

export type TodayProject = {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
};

export type NextActionKind = "upload-cv" | "add-project" | "tailor" | "continue";

export type NextAction = {
  kind: NextActionKind;
  href: string;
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
  originalFileName: string;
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

export function deriveNextAction(
  cvs: TodayCv[],
  projects: TodayProject[]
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
  return {
    kind: "continue",
    href: `/dashboard/job-tailor?cvId=${latest.id}`,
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
        href: `/dashboard/job-tailor?cvId=${cv.id}`,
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

export function deriveAppliedThisWeek(cvs: TodayCv[]): AppliedWeekItem[] {
  return cvs
    .filter(
      (cv) =>
        cv.isTailored &&
        (inLastDays(cv.createdAt, 7) || inLastDays(cv.updatedAt, 7))
    )
    .sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    )
    .map((cv) => ({
      id: cv.id,
      originalFileName: cv.originalFileName,
      href: `/dashboard/job-tailor?cvId=${cv.id}`,
      at: cv.updatedAt,
    }));
}
