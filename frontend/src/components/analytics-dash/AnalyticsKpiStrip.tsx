"use client";

import { useLanguage } from "@/contexts/LanguageContext";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {KPI_KEYS.map((key) => (
          <Card key={key}>
            <CardHeader className="p-4">
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-6 w-12" />
              <Skeleton className="h-3 w-24" />
            </CardHeader>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {KPI_KEYS.map((key) => {
        const metric = kpis[key];
        return (
          <Card key={key}>
            <CardHeader className="p-4 space-y-1">
              <CardDescription>{t(kpiLabelKey(key))}</CardDescription>
              <CardTitle className="text-2xl tabular-nums">
                {formatKpiValue(key, metric.value)}
              </CardTitle>
              <CardDescription>
                {formatDelta(metric.deltaPct, t)}
              </CardDescription>
            </CardHeader>
          </Card>
        );
      })}
    </div>
  );
}
