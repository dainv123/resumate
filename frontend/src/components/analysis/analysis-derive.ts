export type ScoreBand = "low" | "fair" | "strong";

/**
 * `CompatibilityAnalysis.score` is 0–10 from analyzeCompatibility.
 * Analysis panel / SCREEN_SPEC display as 0–100%. Values already >10 pass through.
 */
export function toPercentScore(score: number): number {
  const percent = score <= 10 ? score * 10 : score;
  return Math.round(percent);
}

export function scoreBand(score: number): ScoreBand {
  const percent = toPercentScore(score);
  if (percent < 50) return "low";
  if (percent < 75) return "fair";
  return "strong";
}

export function scoreBandBadgeVariant(
  band: ScoreBand
): "warning" | "info" | "success" {
  switch (band) {
    case "low":
      return "warning";
    case "fair":
      return "info";
    case "strong":
      return "success";
    default: {
      const _exhaustive: never = band;
      return _exhaustive;
    }
  }
}

/** Clamp percent score for progress / label display only. */
export function clampScore(score: number): number {
  return Math.min(100, Math.max(0, toPercentScore(score)));
}

/**
 * AI `analyzeCompatibility` fields are typed string[] but often arrive as objects.
 * Coerce for list/chip display without changing the API contract.
 */
export function analysisListLabel(item: unknown): string {
  if (typeof item === "string") return item;
  if (typeof item === "number" || typeof item === "boolean") return String(item);
  if (item && typeof item === "object") {
    const parts = Object.values(item as Record<string, unknown>).filter(
      (v): v is string => typeof v === "string" && v.length > 0,
    );
    if (parts.length > 0) return parts.join(" — ");
  }
  return "";
}
