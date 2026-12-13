/**
 * Pure helpers for CVs grid. No API calls / no UI copy strings.
 */

import type { CV } from "@/lib/cv";

export type CvsViewId = "all" | "original" | "tailored";

export type CvsUsageSource = "tailored" | "exports";

export type CvsUsage = {
  count: number;
  source: CvsUsageSource;
};

export const CVS_VIEW_KEY = "resumate.cvs.view";

export const CVS_VIEWS: CvsViewId[] = ["all", "original", "tailored"];

export type CvsSortBy = "updatedAt" | "createdAt" | "originalFileName";
export type CvsSortOrder = "ASC" | "DESC";

export function parseCvsView(raw: string | null): CvsViewId {
  if (raw === "all" || raw === "original" || raw === "tailored") return raw;
  return "all";
}

export function filterCvsByView(cvs: CV[], view: CvsViewId): CV[] {
  switch (view) {
    case "all":
      return cvs;
    case "original":
      return cvs.filter((cv) => !cv.isTailored);
    case "tailored":
      return cvs.filter((cv) => cv.isTailored);
    default: {
      const _exhaustive: never = view;
      return _exhaustive;
    }
  }
}

/** Initials for preview thumb — name first, else filename. */
export function cvThumbInitials(cv: CV): string {
  const name = (cv.parsedData as { name?: string } | undefined)?.name?.trim();
  if (name) {
    const parts = name.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0]![0] ?? ""}${parts[1]![0] ?? ""}`.toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  }
  const file = cv.originalFileName.replace(/\.[^/.]+$/, "").trim();
  return (file.slice(0, 2) || "?").toUpperCase();
}

/**
 * Usage: prefer tailored child arrays when present on the payload;
 * else fall back to exportHistory length.
 */
export function cvUsage(cv: CV): CvsUsage {
  const tailored = cv.tailoredCvs ?? cv.tailoredVersions;
  if (Array.isArray(tailored)) {
    return { count: tailored.length, source: "tailored" };
  }
  return { count: cv.exportHistory?.length ?? 0, source: "exports" };
}
