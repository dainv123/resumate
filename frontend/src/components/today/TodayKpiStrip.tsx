"use client";

import Link from "next/link";
import { useLanguage } from "@/contexts/LanguageContext";
import { cn } from "@/lib/utils";
import type { TodayKpis } from "./today-derive";

type TodayKpiStripProps = {
  kpis: TodayKpis;
  className?: string;
};

const ITEMS: { key: keyof TodayKpis; labelKey: string }[] = [
  { key: "cvs", labelKey: "today.kpi.cvs" },
  { key: "projects", labelKey: "today.kpi.projects" },
  { key: "tailored", labelKey: "today.kpi.tailored" },
];

export default function TodayKpiStrip({ kpis, className }: TodayKpiStripProps) {
  const { t } = useLanguage();

  return (
    <div className={cn("space-y-2", className)}>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {ITEMS.map((item) => (
          <div
            key={item.key}
            className="rounded-md border border-border bg-card px-4 py-3 text-card-foreground"
          >
            <p className="text-caption text-muted-foreground">
              {t(item.labelKey)}
            </p>
            <p className="text-h1 text-foreground tabular-nums">
              {kpis[item.key]}
            </p>
          </div>
        ))}
      </div>
      <p className="text-right">
        <Link
          href="/dashboard/analytics"
          className="text-body-sm text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {t("today.viewAnalytics")}
        </Link>
      </p>
    </div>
  );
}
