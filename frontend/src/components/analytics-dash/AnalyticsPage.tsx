"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  analyticsApi,
  type ApplicationsAnalyticsRange,
} from "@/lib/analytics";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/card";
import AnalyticsCvTable from "./AnalyticsCvTable";
import AnalyticsEmpty from "./AnalyticsEmpty";
import AnalyticsFunnel from "./AnalyticsFunnel";
import AnalyticsInsight from "./AnalyticsInsight";
import AnalyticsInsufficient from "./AnalyticsInsufficient";
import AnalyticsKpiStrip from "./AnalyticsKpiStrip";
import AnalyticsToolbar from "./AnalyticsToolbar";
import AnalyticsVelocity from "./AnalyticsVelocity";
import {
  ANALYTICS_RANGE_KEY,
  parseAnalyticsRange,
} from "./analytics-derive";

export default function AnalyticsPage() {
  const { t } = useLanguage();
  const [range, setRange] = useState<ApplicationsAnalyticsRange>("30");
  const [rangeReady, setRangeReady] = useState(false);
  const [exporting, setExporting] = useState(false);

  // Read persisted range once before fetching — avoid summary?range=30 then 180.
  useEffect(() => {
    setRange(parseAnalyticsRange(localStorage.getItem(ANALYTICS_RANGE_KEY)));
    setRangeReady(true);
  }, []);

  const handleRangeChange = (next: ApplicationsAnalyticsRange) => {
    setRange(next);
    localStorage.setItem(ANALYTICS_RANGE_KEY, next);
  };

  const {
    data: summary,
    isLoading,
    isError,
    isFetching,
    refetch,
    dataUpdatedAt,
  } = useQuery({
    queryKey: ["analytics", "applications-summary", range],
    queryFn: () => analyticsApi.getApplicationsSummary(range),
    staleTime: 60 * 1000,
    enabled: rangeReady,
  });

  const showCachedError = isError && !!summary;
  const empty = !!summary && summary.meta.totalInRange === 0;
  const insufficient = !!summary?.meta.insufficient;

  const handleExport = async () => {
    setExporting(true);
    try {
      const csv = await analyticsApi.exportApplicationsCsv(range);
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "job-applications.csv";
      a.click();
      URL.revokeObjectURL(url);
      toast(t("analyticsDash.toast.exported"));
    } catch {
      toast(t("analyticsDash.toast.exportFailed"));
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-4">
      {(isError && !summary) || showCachedError ? (
        <Card>
          <CardContent className="flex items-center justify-between gap-3 p-4">
            <p className="text-sm">
              {t("analyticsDash.error")}
              {showCachedError && dataUpdatedAt
                ? ` ${t("analyticsDash.errorCached")}`
                : ""}
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void refetch()}
            >
              {t("analyticsDash.retry")}
            </Button>
          </CardContent>
        </Card>
      ) : null}

      <AnalyticsToolbar
        range={range}
        onRangeChange={handleRangeChange}
        onExport={() => void handleExport()}
        exporting={exporting}
      />

      {isLoading && !summary ? (
        <div className="space-y-4" aria-busy="true">
          <AnalyticsKpiStrip loading />
          <AnalyticsFunnel loading />
          <AnalyticsCvTable loading />
          <AnalyticsVelocity loading />
        </div>
      ) : null}

      {summary && empty ? <AnalyticsEmpty /> : null}

      {summary && !empty ? (
        <div
          className="space-y-4"
          aria-busy={isFetching ? true : undefined}
        >
          <AnalyticsKpiStrip kpis={summary.kpis} />
          <div className="grid gap-4 lg:grid-cols-2">
            <AnalyticsFunnel funnel={summary.funnel} />
            <AnalyticsVelocity velocity={summary.velocity} />
          </div>
          {insufficient ? (
            <AnalyticsInsufficient count={summary.meta.totalInRange} />
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              <AnalyticsCvTable rows={summary.cvPerformance} />
              <AnalyticsInsight responseTime={summary.responseTime} />
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
