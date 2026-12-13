/**
 * Pure derive helpers for Jobs list. No API calls / no UI copy.
 * Mirrors JobTailorHistory merge rules.
 */

import type { LucideIcon } from "lucide-react";
import {
  FileText,
  Gauge,
  MessagesSquare,
  Search,
  Send,
  Trophy,
  Wand2,
  XCircle,
} from "lucide-react";
import type {
  CompatibilityAnalysis,
  CV,
  CvCoverLetter,
  CvMatchingAnalysis,
  JobDescription,
} from "@/lib/cv";
import type {
  JobApplication,
  JobApplicationStage,
} from "@/lib/job-applications";

export const JOB_APPLICATION_STAGES: JobApplicationStage[] = [
  "applied",
  "screening",
  "interview",
  "offer",
  "closed",
];

/** Maps application stage → Badge semantic variant (DESIGN_TOKENS). */
export type JobApplicationStageBadgeVariant =
  | "neutral"
  | "info"
  | "warning"
  | "success"
  | "muted";

export function jobApplicationStageBadgeVariant(
  stage: JobApplicationStage
): JobApplicationStageBadgeVariant {
  switch (stage) {
    case "applied":
      return "neutral";
    case "screening":
      return "info";
    case "interview":
      return "warning";
    case "offer":
      return "success";
    case "closed":
      return "muted";
    default: {
      const _exhaustive: never = stage;
      return _exhaustive;
    }
  }
}

/** Stage-specific Lucide icons (prefix on stage Badge). */
export function jobApplicationStageIcon(
  stage: JobApplicationStage
): LucideIcon {
  switch (stage) {
    case "applied":
      return Send;
    case "screening":
      return Search;
    case "interview":
      return MessagesSquare;
    case "offer":
      return Trophy;
    case "closed":
      return XCircle;
    default: {
      const _exhaustive: never = stage;
      return _exhaustive;
    }
  }
}

/** Newest application wins per jobDescriptionId. */
export function applicationsByJobDescriptionId(
  apps: JobApplication[]
): Map<string, JobApplication> {
  const map = new Map<string, JobApplication>();
  const sorted = [...apps].sort(
    (a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  for (const app of sorted) {
    const jdId = app.jobDescriptionId;
    if (!jdId || map.has(jdId)) continue;
    map.set(jdId, app);
  }
  return map;
}

export type JobsAction = "analyze" | "cover-letter" | "tailor";

/** Maps to Badge `variant` (semantic token colors). */
export type JobsActionBadgeVariant = "info" | "warning" | "success";

export type JobsViewId = "all" | "tailor" | "analyze" | "cover-letter";

/** Top-level Jobs page mode: JD list vs activity history. */
export type JobsMode = "jd" | "activity";

export const JOBS_MODE_KEY = "resumate.jobs.mode";

export type JdListRow = {
  id: string;
  title: string;
  company?: string;
  description: string;
  location?: string;
  updatedAt: string;
  tailoredCount: number;
  analysisCount: number;
  letterCount: number;
  jd: JobDescription;
};

export function jobsActionBadgeVariant(
  action: JobsAction
): JobsActionBadgeVariant {
  switch (action) {
    case "analyze":
      return "info";
    case "cover-letter":
      return "warning";
    case "tailor":
      return "success";
    default: {
      const _exhaustive: never = action;
      return _exhaustive;
    }
  }
}

export function jobsActionBadgeIcon(action: JobsAction): LucideIcon {
  switch (action) {
    case "analyze":
      return Gauge;
    case "cover-letter":
      return FileText;
    case "tailor":
      return Wand2;
    default: {
      const _exhaustive: never = action;
      return _exhaustive;
    }
  }
}

export type JobsRow = {
  id: string;
  action: JobsAction;
  createdAt: string;
  jobTitle: string;
  company?: string;
  jobDescription: string;
  jobDescriptionId?: string;
  cvId?: string;
  cvLabel: string;
  score?: number;
  analysis?: CompatibilityAnalysis;
  coverLetter?: string;
  tailoredCvId?: string;
};

export type JobsFilterState = {
  search: string;
  /** Empty = all actions within the active view */
  actions: JobsAction[];
};

export const JOBS_VIEW_KEY = "resumate.jobs.view";

export const JOBS_VIEWS: JobsViewId[] = [
  "all",
  "tailor",
  "analyze",
  "cover-letter",
];

const DEFAULT_JOB_TITLE = "Job Description";

function isPlaceholderJobTitle(title?: string) {
  const t = title?.trim().toLowerCase() || "";
  return !t || t === "job" || t === "job description";
}

function jdLabel(
  snapshot?: { title?: string; company?: string; description?: string },
  jd?: { title?: string; company?: string; description?: string }
) {
  const stored = snapshot?.title || jd?.title;
  const title = isPlaceholderJobTitle(stored) ? DEFAULT_JOB_TITLE : stored!;
  const company = snapshot?.company || jd?.company;
  const description = snapshot?.description || jd?.description || "";
  return { title, company, description };
}

function cvFileName(
  cv?: { id?: string; originalFileName?: string } | null,
  sourceById?: Map<string, CV>,
  sourceCvId?: string | null
) {
  if (sourceCvId && sourceById?.get(sourceCvId)?.originalFileName) {
    return sourceById.get(sourceCvId)!.originalFileName;
  }
  return cv?.originalFileName || "-";
}

function toCompatibility(a: CvMatchingAnalysis): CompatibilityAnalysis {
  return {
    score: a.score,
    matchedSkills: a.matchedSkills || [],
    missingSkills: a.missingSkills || [],
    matchedExperience: [],
    missingRequirements: [],
    suggestions: a.suggestions || [],
    strengths: a.strengths || [],
  };
}

export function buildJobTailorLink(
  row: Pick<JobsRow, "cvId" | "jobDescriptionId">
): string {
  const params = new URLSearchParams();
  if (row.cvId) params.set("cvId", row.cvId);
  if (row.jobDescriptionId) params.set("jobDescriptionId", row.jobDescriptionId);
  const qs = params.toString();
  return qs ? `/dashboard/job-tailor?${qs}` : "/dashboard/job-tailor";
}

export function rowLink(row: JobsRow): string {
  if (row.tailoredCvId) {
    return `/dashboard/cv/${row.tailoredCvId}`;
  }
  return buildJobTailorLink(row);
}

export function mergeJobsRows(
  cvs: CV[],
  analyses: CvMatchingAnalysis[],
  coverLetters: CvCoverLetter[]
): JobsRow[] {
  const cvsById = new Map(cvs.map((cv) => [cv.id, cv]));
  const tailoredCvs = cvs.filter((cv) => cv.isTailored);
  const items: JobsRow[] = [];

  for (const a of analyses) {
    const { title, company, description } = jdLabel(
      a.jobDescriptionSnapshot,
      a.jobDescription
    );
    items.push({
      id: `analyze-${a.id}`,
      action: "analyze",
      createdAt: a.createdAt,
      jobTitle: title,
      company,
      jobDescription: a.jobDescription?.description || description,
      jobDescriptionId: a.jobDescriptionId,
      cvId: a.cvId,
      cvLabel: cvFileName(a.cv, cvsById, a.cvId),
      score: a.score,
      analysis: toCompatibility(a),
    });
  }

  for (const c of coverLetters) {
    const { title, company, description } = jdLabel(
      c.jobDescriptionSnapshot,
      c.jobDescription
    );
    items.push({
      id: `cover-${c.id}`,
      action: "cover-letter",
      createdAt: c.createdAt,
      jobTitle: title,
      company,
      jobDescription: c.jobDescription?.description || description,
      jobDescriptionId: c.jobDescriptionId,
      cvId: c.cvId,
      cvLabel: cvFileName(c.cv, cvsById, c.cvId),
      coverLetter: c.content,
    });
  }

  for (const cv of tailoredCvs) {
    const { title, company, description } = jdLabel(undefined, cv.jobDescription);
    items.push({
      id: `tailor-${cv.id}`,
      action: "tailor",
      createdAt: cv.createdAt,
      jobTitle: title,
      company,
      jobDescription: description,
      jobDescriptionId: cv.jobDescriptionId,
      cvId: cv.originalCvId,
      cvLabel: cvFileName(cv, cvsById, cv.originalCvId),
      tailoredCvId: cv.id,
    });
  }

  return items.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export function parseJobsView(raw: string | null): JobsViewId {
  if (
    raw === "all" ||
    raw === "tailor" ||
    raw === "analyze" ||
    raw === "cover-letter"
  ) {
    return raw;
  }
  return "all";
}

export function filterJobsRows(
  rows: JobsRow[],
  view: JobsViewId,
  filter: JobsFilterState
): JobsRow[] {
  const q = filter.search.trim().toLowerCase();
  return rows.filter((row) => {
    if (view !== "all" && row.action !== view) return false;
    if (filter.actions.length > 0 && !filter.actions.includes(row.action)) {
      return false;
    }
    if (!q) return true;
    const hay = `${row.jobTitle} ${row.company ?? ""} ${row.cvLabel}`.toLowerCase();
    return hay.includes(q);
  });
}

export function emptyJobsFilter(): JobsFilterState {
  return { search: "", actions: [] };
}

export function isFilterActive(filter: JobsFilterState): boolean {
  return filter.search.trim().length > 0 || filter.actions.length > 0;
}

export function parseJobsMode(raw: string | null): JobsMode {
  return raw === "activity" ? "activity" : "jd";
}

export function buildJdListRows(
  jds: JobDescription[],
  cvs: CV[],
  analyses: CvMatchingAnalysis[],
  coverLetters: CvCoverLetter[]
): JdListRow[] {
  return jds.map((jd) => {
    const title = isPlaceholderJobTitle(jd.title)
      ? DEFAULT_JOB_TITLE
      : jd.title;
    return {
      id: jd.id,
      title,
      company: jd.company,
      description: jd.description,
      location: jd.location,
      updatedAt: jd.updatedAt,
      tailoredCount: cvs.filter(
        (cv) => cv.isTailored && cv.jobDescriptionId === jd.id
      ).length,
      analysisCount: analyses.filter((a) => a.jobDescriptionId === jd.id)
        .length,
      letterCount: coverLetters.filter((c) => c.jobDescriptionId === jd.id)
        .length,
      jd,
    };
  });
}

export function filterJdListRows(
  rows: JdListRow[],
  search: string
): JdListRow[] {
  const q = search.trim().toLowerCase();
  if (!q) return rows;
  return rows.filter((row) => {
    const hay = `${row.title} ${row.company ?? ""} ${row.location ?? ""} ${row.description}`.toLowerCase();
    return hay.includes(q);
  });
}

export function artifactsForJd(
  jdId: string,
  cvs: CV[],
  analyses: CvMatchingAnalysis[],
  coverLetters: CvCoverLetter[]
) {
  return {
    tailored: cvs.filter(
      (cv) => cv.isTailored && cv.jobDescriptionId === jdId
    ),
    analyses: analyses.filter((a) => a.jobDescriptionId === jdId),
    letters: coverLetters.filter((c) => c.jobDescriptionId === jdId),
  };
}

/** Distinct CVs linked to a JD via tailor / analysis / cover letter. */
export function cvCandidatesForJd(
  jdId: string,
  cvs: CV[],
  analyses: CvMatchingAnalysis[],
  coverLetters: CvCoverLetter[]
): CV[] {
  const artifacts = artifactsForJd(jdId, cvs, analyses, coverLetters);
  const byId = new Map<string, CV>();
  for (const cv of artifacts.tailored) byId.set(cv.id, cv);
  for (const a of artifacts.analyses) {
    if (!a.cvId || byId.has(a.cvId)) continue;
    const cv = cvs.find((c) => c.id === a.cvId);
    if (cv) byId.set(cv.id, cv);
  }
  for (const letter of artifacts.letters) {
    if (!letter.cvId || byId.has(letter.cvId)) continue;
    const cv = cvs.find((c) => c.id === letter.cvId);
    if (cv) byId.set(cv.id, cv);
  }
  return [...byId.values()];
}
