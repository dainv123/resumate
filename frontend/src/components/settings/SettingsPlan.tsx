"use client";

import type { UserStats } from "@/lib/users";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/Button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPlanLabel } from "./settings-derive";

type SettingsPlanProps = {
  stats: UserStats | undefined;
  loading?: boolean;
  isError?: boolean;
  onRetry: () => void;
};

export default function SettingsPlan({
  stats,
  loading,
  isError,
  onRetry,
}: SettingsPlanProps) {
  const { t } = useLanguage();

  if (isError) {
    return (
      <div className="space-y-4">
        <h2 className="text-h2 text-foreground">
          {t("settings.planAndUsageTitle")}
        </h2>
        <div className="flex items-center justify-between gap-3 rounded-md border border-destructive/40 bg-card px-4 py-3">
          <p className="text-body-sm text-foreground">
            {t("settings.usageError")}
          </p>
          <Button type="button" variant="outline" size="sm" onClick={onRetry}>
            {t("settings.retry")}
          </Button>
        </div>
      </div>
    );
  }

  if (loading || !stats) {
    return (
      <div className="space-y-4" aria-busy="true">
        <Skeleton className="h-7 w-40" />
        <Skeleton className="h-10 w-full" />
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-9 w-full" />
        ))}
      </div>
    );
  }

  const rows = [
    { label: t("settings.totalCVs"), value: stats.totalCvs },
    { label: t("settings.projects"), value: stats.totalProjects },
    { label: t("settings.subProjects"), value: stats.totalSubProjects },
    { label: t("settings.tailoredCVs"), value: stats.tailoredCvs },
  ];

  const features = [
    t("settings.unlimitedCVUploads"),
    t("settings.unlimitedProjects"),
    t("settings.aiJobTailoring"),
    t("settings.portfolioGenerator"),
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-h2 text-foreground">
        {t("settings.planAndUsageTitle")}
      </h2>

      <div className="flex items-center justify-between rounded-sm border border-border px-4 py-3">
        <span className="text-body-sm text-muted-foreground">
          {t("settings.planAndUsage")}
        </span>
        <span className="text-body font-medium text-foreground">
          {t("settings.planLabel", { plan: formatPlanLabel(stats.plan) })}
        </span>
      </div>

      <dl className="divide-y divide-border rounded-sm border border-border">
        {rows.map((row) => (
          <div
            key={row.label}
            className="flex items-center justify-between gap-4 px-4 py-[var(--row-pad,0.625rem)]"
          >
            <dt className="text-body-sm text-muted-foreground">{row.label}</dt>
            <dd className="text-body font-medium text-foreground tabular-nums">
              {row.value}
            </dd>
          </div>
        ))}
      </dl>

      <Separator />

      <div className="space-y-2">
        <h3 className="text-body font-medium text-foreground">
          {t("settings.planFeatures")}
        </h3>
        <ul className="space-y-1.5 text-body-sm text-muted-foreground">
          {features.map((feature) => (
            <li key={feature}>{feature}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
