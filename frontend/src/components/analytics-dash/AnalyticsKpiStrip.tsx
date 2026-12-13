"use client";

import { useLanguage } from "@/contexts/LanguageContext";
import { Skeleton } from "@/components/ui/skeleton";
import type { ApplicationsAnalyticsSummary } from "@/lib/analytics";
import { formatDelta, formatKpiValue, kpiLabelKey } from "./analytics-derive";

const KPI_KEYS = [
  "applicationsSent",
  "responseRate",
  "interviewRate",
  "offerRate",
] as const;

type AnalyticsKpiStripProps = {
  kpis?: ApplicationsAnalyticsSummary["kpis"];
  loading?: boolean;
};

export default function AnalyticsKpiStrip({
  kpis,
  loading,
}: AnalyticsKpiStripProps) {
  const { t } = useLanguage();

  if (loading || !kpis) {
    return (
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {KPI_KEYS.map((key) => (
          <div
            key={key}
            className="space-y-2 rounded-md border border-border bg-card p-4"
          >
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-7 w-16" />
            <Skeleton className="h-3 w-32" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {KPI_KEYS.map((key) => {
        const metric = kpis[key];
        return (
          <div
            key={key}
            className="rounded-md border border-border bg-card p-4 text-card-foreground"
          >
            <p className="text-caption text-muted-foreground">
              {t(kpiLabelKey(key))}
            </p>
            <p className="mt-1 text-h1 tabular-nums text-foreground">
              {formatKpiValue(key, metric.value)}
            </p>
            <p className="mt-1 text-caption text-muted-foreground">
              {formatDelta(metric.deltaPct, t)}
            </p>
          </div>
        );
      })}
    </div>
  );
}
