import type { ApplicationsAnalyticsRange } from "@/lib/analytics";

export const ANALYTICS_RANGE_KEY = "resumate.analytics.range";

export const ANALYTICS_RANGES: ApplicationsAnalyticsRange[] = [
  "30",
  "90",
  "180",
  "365",
  "all",
];

export function parseAnalyticsRange(
  raw: string | null
): ApplicationsAnalyticsRange {
  if (
    raw === "30" ||
    raw === "90" ||
    raw === "180" ||
    raw === "365" ||
    raw === "all"
  ) {
    return raw;
  }
  return "30";
}

export function rangeLabelKey(range: ApplicationsAnalyticsRange): string {
  switch (range) {
    case "30":
      return "analyticsDash.range.d30";
    case "90":
      return "analyticsDash.range.d90";
    case "180":
      return "analyticsDash.range.d180";
    case "365":
      return "analyticsDash.range.d365";
    case "all":
      return "analyticsDash.range.all";
    default: {
      const _exhaustive: never = range;
      return _exhaustive;
    }
  }
}

export function stageLabelKey(stage: string): string {
  switch (stage) {
    case "applied":
      return "analyticsDash.stages.applied";
    case "screening":
      return "analyticsDash.stages.screening";
    case "interview":
      return "analyticsDash.stages.interview";
    case "offer":
      return "analyticsDash.stages.offer";
    case "closed":
      return "analyticsDash.stages.closed";
    default:
      return "analyticsDash.stages.applied";
  }
}

export function formatDelta(
  deltaPct: number | null,
  t: (key: string, vars?: Record<string, string | number>) => string
): string {
  if (deltaPct === null) return t("analyticsDash.delta.na");
  if (deltaPct === 0) return t("analyticsDash.delta.flat");
  if (deltaPct > 0) {
    return t("analyticsDash.delta.up", { n: deltaPct });
  }
  return t("analyticsDash.delta.down", { n: Math.abs(deltaPct) });
}

export function kpiLabelKey(
  key: "applicationsSent" | "responseRate" | "interviewRate" | "offerRate"
): string {
  switch (key) {
    case "applicationsSent":
      return "analyticsDash.kpi.applicationsSent";
    case "responseRate":
      return "analyticsDash.kpi.responseRate";
    case "interviewRate":
      return "analyticsDash.kpi.interviewRate";
    case "offerRate":
      return "analyticsDash.kpi.offerRate";
    default: {
      const _exhaustive: never = key;
      return _exhaustive;
    }
  }
}

export function formatKpiValue(
  key: "applicationsSent" | "responseRate" | "interviewRate" | "offerRate",
  value: number
): string {
  if (key === "applicationsSent") return String(value);
  return `${value}%`;
}
