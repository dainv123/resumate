/**
 * Pure helpers for Job Tailor workspace. No API / no UI copy.
 */

import type {
  CompatibilityAnalysis,
  CV,
  CvCoverLetter,
  CvMatchingAnalysis,
} from "@/lib/cv";

export const WORKSPACE_NOTE_PREFIX = "resumate.workspace.notes.";

export type WorkspaceTab = "overview" | "cv" | "results" | "notes";

export type WorkflowStepId =
  | "selectCv"
  | "jobDescription"
  | "analyze"
  | "tailor"
  | "coverLetter";

/** Matches rail priority: Tailor before Analyze (Analyze is optional to skip). */
export const WORKFLOW_STEPS: WorkflowStepId[] = [
  "selectCv",
  "jobDescription",
  "tailor",
  "analyze",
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

/** Artifact-based — skipping Analyze still shows Tailor done when tailoredCv exists. */
export function workflowCompletion(state: WorkflowState): Record<
  WorkflowStepId,
  boolean
> {
  return {
    selectCv: Boolean(state.selectedCv),
    jobDescription: hasJobDescription(state.jobDescription),
    analyze: Boolean(state.compatibilityAnalysis),
    tailor: Boolean(state.tailoredCv),
    coverLetter: Boolean(state.coverLetter?.trim()),
  };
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

/** Which Run / Generate-new controls belong in the right rail. */
export function railActionVisibility(state: WorkflowState): {
  canRun: boolean;
  showTailor: boolean;
  showAnalyze: boolean;
  showCover: boolean;
  /** forceNew only matters once reuseable analysis/cover exists */
  showGenerateNew: boolean;
} {
  const canRun =
    Boolean(state.selectedCv) && hasJobDescription(state.jobDescription);
  const hasAnalysis = Boolean(state.compatibilityAnalysis);
  const hasCover = Boolean(state.coverLetter?.trim());
  return {
    canRun,
    showTailor: canRun && !state.tailoredCv,
    showAnalyze: canRun && !hasAnalysis,
    showCover: canRun && !hasCover,
    /** Regen when any artifact exists (CV/JD may have changed). */
    showGenerateNew:
      canRun && (Boolean(state.tailoredCv) || hasAnalysis || hasCover),
  };
}

export function hashJobDescription(jobDescription: string): string {
  const text = jobDescription.trim();
  let h = 0;
  for (let i = 0; i < text.length; i++) {
    h = (h * 31 + text.charCodeAt(i)) | 0;
  }
  return String(h);
}

export type SessionNote = {
  id: string;
  text: string;
  createdAt: string;
};

export function noteStorageKey(cvId: string, jobDescription: string): string {
  return `${WORKSPACE_NOTE_PREFIX}${cvId}.${hashJobDescription(jobDescription)}`;
}

function parseStoredNotes(raw: string | null): SessionNote[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed)) {
      return parsed.filter(
        (n): n is SessionNote =>
          Boolean(n) &&
          typeof n === "object" &&
          typeof (n as SessionNote).id === "string" &&
          typeof (n as SessionNote).text === "string"
      );
    }
  } catch {
    // Legacy single-string note → one chat entry.
  }
  const trimmed = raw.trim();
  if (!trimmed) return [];
  return [
    {
      id: "legacy",
      text: trimmed,
      createdAt: new Date(0).toISOString(),
    },
  ];
}

export function readSessionNotes(
  cvId: string,
  jobDescription: string
): SessionNote[] {
  if (typeof window === "undefined") return [];
  return parseStoredNotes(
    localStorage.getItem(noteStorageKey(cvId, jobDescription))
  );
}

/** @deprecated Prefer readSessionNotes — kept for single-string callers. */
export function readSessionNote(cvId: string, jobDescription: string): string {
  const notes = readSessionNotes(cvId, jobDescription);
  return notes.map((n) => n.text).join("\n\n");
}

export function appendSessionNote(
  cvId: string,
  jobDescription: string,
  text: string
): SessionNote[] {
  const trimmed = text.trim();
  if (!trimmed) return readSessionNotes(cvId, jobDescription);
  const key = noteStorageKey(cvId, jobDescription);
  const next: SessionNote[] = [
    ...readSessionNotes(cvId, jobDescription),
    {
      id:
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `n-${Date.now()}`,
      text: trimmed,
      createdAt: new Date().toISOString(),
    },
  ];
  localStorage.setItem(key, JSON.stringify(next));
  return next;
}

export function writeSessionNote(
  cvId: string,
  jobDescription: string,
  note: string
): void {
  appendSessionNote(cvId, jobDescription, note);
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

export function sessionPairKey(cvId: string, jobDescriptionId: string): string {
  return `${cvId}:${jobDescriptionId}`;
}

function toCompatibilityAnalysis(
  row: CvMatchingAnalysis
): CompatibilityAnalysis {
  return {
    score: row.score,
    matchedSkills: row.matchedSkills ?? [],
    missingSkills: row.missingSkills ?? [],
    matchedExperience: [],
    missingRequirements: [],
    suggestions: row.suggestions ?? [],
    strengths: row.strengths ?? [],
  };
}

/** Restore prior run artifacts for the same (cvId, jobDescriptionId) after reload. */
export function restoreSessionArtifacts(input: {
  cvs: CV[];
  analyses: CvMatchingAnalysis[];
  coverLetters: CvCoverLetter[];
  cvId: string;
  jobDescriptionId: string;
}): {
  tailoredCv: CV | null;
  analysis: CompatibilityAnalysis | null;
  coverLetter: string;
} {
  const { cvs, analyses, coverLetters, cvId, jobDescriptionId } = input;

  const tailoredCv =
    cvs
      .filter(
        (cv) =>
          cv.isTailored &&
          cv.originalCvId === cvId &&
          cv.jobDescriptionId === jobDescriptionId
      )
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )[0] ?? null;

  const analysisRow =
    analyses.find(
      (row) => row.cvId === cvId && row.jobDescriptionId === jobDescriptionId
    ) ?? null;

  const coverRow =
    coverLetters.find(
      (row) => row.cvId === cvId && row.jobDescriptionId === jobDescriptionId
    ) ?? null;

  return {
    tailoredCv,
    analysis: analysisRow ? toCompatibilityAnalysis(analysisRow) : null,
    coverLetter: coverRow?.content?.trim() || coverRow?.personalizedContent?.trim() || "",
  };
}
