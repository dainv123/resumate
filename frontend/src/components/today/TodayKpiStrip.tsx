"use client";

import { useLanguage } from "@/contexts/LanguageContext";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
    <div className={cn("grid gap-4 sm:grid-cols-3", className)}>
      {ITEMS.map((item) => (
        <Card key={item.key}>
          <CardHeader>
            <CardDescription>{t(item.labelKey)}</CardDescription>
            <CardTitle className="text-2xl tabular-nums">
              {kpis[item.key]}
            </CardTitle>
          </CardHeader>
        </Card>
      ))}
    </div>
  );
}
