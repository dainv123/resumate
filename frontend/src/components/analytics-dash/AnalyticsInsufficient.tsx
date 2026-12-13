"use client";

import { useLanguage } from "@/contexts/LanguageContext";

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
    <div className="space-y-3 rounded-md border border-border bg-card p-4 text-card-foreground">
      <p className="text-body text-foreground">
        {t("analyticsDash.insufficient.title")}
      </p>
      <p className="text-caption text-muted-foreground">
        {t("analyticsDash.insufficient.progress", { n: count, target })}
      </p>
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
          className="h-full bg-primary transition-[width] duration-[var(--motion-base)]"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
