/**
 * Pure helpers for Job Tailor workspace. No API / no UI copy.
 */

import type { CompatibilityAnalysis, CV } from "@/lib/cv";

export const WORKSPACE_NOTE_PREFIX = "resumate.workspace.notes.";

export type WorkspaceTab = "overview" | "cv" | "results";

export type WorkflowStepId =
  | "selectCv"
  | "jobDescription"
  | "analyze"
  | "tailor"
  | "coverLetter";

export const WORKFLOW_STEPS: WorkflowStepId[] = [
  "selectCv",
  "jobDescription",
  "analyze",
  "tailor",
  "coverLetter",
];

export type NextActionKind =
  | "uploadCv"
  | "selectCv"
  | "pasteJd"
  | "tailor"
  | "analyze"
  | "coverLetter"
  | "done";

export type WorkflowState = {
  hasCvs: boolean;
  selectedCv: CV | null;
  jobDescription: string;
  compatibilityAnalysis: CompatibilityAnalysis | null;
  tailoredCv: CV | null;
  coverLetter: string;
};

export function hasJobDescription(jobDescription: string): boolean {
  return jobDescription.trim().length > 0;
}

export function workflowCompletion(state: WorkflowState): Record<
  WorkflowStepId,
  boolean
> {
  const raw: Record<WorkflowStepId, boolean> = {
    selectCv: Boolean(state.selectedCv),
    jobDescription: hasJobDescription(state.jobDescription),
    analyze: Boolean(state.compatibilityAnalysis),
    tailor: Boolean(state.tailoredCv),
    coverLetter: Boolean(state.coverLetter?.trim()),
  };
  // Sequential display: later steps cannot look done if an earlier step is open.
  let blocked = false;
  const sequential = {} as Record<WorkflowStepId, boolean>;
  for (const step of WORKFLOW_STEPS) {
    if (blocked) {
      sequential[step] = false;
      continue;
    }
    sequential[step] = raw[step];
    if (!raw[step]) blocked = true;
  }
  return sequential;
}

export function currentWorkflowStep(state: WorkflowState): WorkflowStepId {
  const done = workflowCompletion(state);
  for (const step of WORKFLOW_STEPS) {
    if (!done[step]) return step;
  }
  return "coverLetter";
}

const GENERIC_JD_TITLES = new Set([
  "job description",
  "jd",
  "mô tả công việc",
  "mo ta cong viec",
]);

export function formatTrackedJdSubtitle(jd: {
  title?: string;
  company?: string;
} | null): string | null {
  if (!jd) return null;
  const title = jd.title?.trim() ?? "";
  const company = jd.company?.trim() ?? "";
  const titleOk = title.length > 0 && !GENERIC_JD_TITLES.has(title.toLowerCase());
  if (titleOk && company) return `${company} · ${title}`;
  if (titleOk) return title;
  if (company) return company;
  return null;
}

export function deriveNextAction(state: WorkflowState): NextActionKind {
  if (!state.hasCvs) return "uploadCv";
  if (!state.selectedCv) return "selectCv";
  if (!hasJobDescription(state.jobDescription)) return "pasteJd";
  if (!state.tailoredCv) return "tailor";
  if (!state.compatibilityAnalysis) return "analyze";
  if (!state.coverLetter?.trim()) return "coverLetter";
  return "done";
}

export function hashJobDescription(jobDescription: string): string {
  const text = jobDescription.trim();
  let h = 0;
  for (let i = 0; i < text.length; i++) {
    h = (h * 31 + text.charCodeAt(i)) | 0;
  }
  return String(h);
}

export function noteStorageKey(cvId: string, jobDescription: string): string {
  return `${WORKSPACE_NOTE_PREFIX}${cvId}.${hashJobDescription(jobDescription)}`;
}

export function readSessionNote(cvId: string, jobDescription: string): string {
  if (typeof window === "undefined") return "";
  return localStorage.getItem(noteStorageKey(cvId, jobDescription)) ?? "";
}

export function writeSessionNote(
  cvId: string,
  jobDescription: string,
  note: string
): void {
  const key = noteStorageKey(cvId, jobDescription);
  const trimmed = note.trim();
  if (!trimmed) {
    localStorage.removeItem(key);
    return;
  }
  localStorage.setItem(key, trimmed);
}

export function filterCvs(
  cvs: CV[],
  search: string,
  tailoredOnly: boolean
): CV[] {
  const q = search.trim().toLowerCase();
  return cvs.filter((cv) => {
    if (tailoredOnly && !cv.isTailored) return false;
    if (!q) return true;
    const name = cv.parsedData.contact?.name?.toLowerCase() ?? "";
    const file = cv.originalFileName.toLowerCase();
    return name.includes(q) || file.includes(q);
  });
}
