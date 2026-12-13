"use client";

import { useLanguage } from "@/contexts/LanguageContext";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type AnalyticsInsufficientProps = {
  count: number;
  target?: number;
};

export default function AnalyticsInsufficient({
  count,
  target = 5,
}: AnalyticsInsufficientProps) {
  const { t } = useLanguage();
  const pct = Math.min(100, Math.round((count / target) * 100));

  return (
    <Card>
      <CardHeader className="p-4 pb-2">
        <CardTitle className="text-sm">
          {t("analyticsDash.insufficient.title")}
        </CardTitle>
        <CardDescription>
          {t("analyticsDash.insufficient.progress", { n: count, target })}
        </CardDescription>
      </CardHeader>
      <CardContent className="p-4 pt-0">
        <div
          className="h-2 w-full overflow-hidden rounded-full bg-muted"
          role="progressbar"
          aria-valuenow={count}
          aria-valuemin={0}
          aria-valuemax={target}
          aria-label={t("analyticsDash.insufficient.progress", {
            n: count,
            target,
          })}
        >
          <div
            className="h-full bg-primary transition-[width]"
            style={{ width: `${pct}%` }}
          />
        </div>
      </CardContent>
    </Card>
  );
}
