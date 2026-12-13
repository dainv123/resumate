"use client";

import { useLanguage } from "@/contexts/LanguageContext";
import {
  Card,
  CardContent,
  CardDescription,
} from "@/components/ui/card";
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
    <Card>
      <CardContent className="space-y-1 p-4">
        <p className="text-sm font-medium">
          {t("analyticsDash.responseTime.avg", { n: avg })}
        </p>
        {responseTime.insightKey ? (
          <CardDescription>
            {t("analyticsDash.responseTime.sampleHint")}
          </CardDescription>
        ) : null}
      </CardContent>
    </Card>
  );
}
