"use client";

import { useLanguage } from "@/contexts/LanguageContext";
import type { ApplicationsAnalyticsSummary } from "@/lib/analytics";

type AnalyticsInsightProps = {
  responseTime: ApplicationsAnalyticsSummary["responseTime"];
};

export default function AnalyticsInsight({
  responseTime,
}: AnalyticsInsightProps) {
  const { t } = useLanguage();
  const avg = responseTime.avgDaysToFirstResponse;

  if (avg == null) return null;

  return (
    <section className="rounded-md border border-border bg-card p-4 text-card-foreground">
      <p className="text-body text-foreground">
        {t("analyticsDash.responseTime.avg", { n: avg })}
      </p>
      {responseTime.insightKey ? (
        <p className="mt-1 text-body-sm text-muted-foreground">
          {t("analyticsDash.responseTime.sampleHint")}
        </p>
      ) : null}
    </section>
  );
}
