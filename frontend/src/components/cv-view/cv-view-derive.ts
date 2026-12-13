import type { CV } from "@/lib/cv";

export type CvTypeBadge = "original" | "tailored";

export function cvTypeBadge(cv: Pick<CV, "isTailored">): CvTypeBadge {
  return cv.isTailored ? "tailored" : "original";
}

export function hasJobDescriptionAction(cv: CV): boolean {
  const jd = cv.jobDescription;
  if (!jd) return false;
  return jd.title !== "No job description available";
}

export function hasMatchingAnalysisAction(cv: CV): boolean {
  return Boolean(cv.matchingAnalysis && cv.matchingAnalysis.score > 0);
}

export function hasCoverLetterAction(cv: CV): boolean {
  return Boolean(cv.coverLetter && cv.coverLetter.trim() !== "");
}

export function hasParsedPreview(cv: CV): boolean {
  return Boolean(cv.parsedData);
}

export function tailoredCount(cv: CV): number {
  return cv.tailoredCvs?.length ?? cv.tailoredVersions?.length ?? 0;
}

export function hasRelationships(cv: CV): boolean {
  return Boolean(cv.originalCvId) || tailoredCount(cv) > 0;
}

export function formatCvDate(iso: string, locale: string): string {
  return new Date(iso).toLocaleDateString(locale === "vi" ? "vi-VN" : "en-US");
}
