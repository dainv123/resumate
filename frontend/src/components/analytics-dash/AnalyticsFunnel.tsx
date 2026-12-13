"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useLanguage } from "@/contexts/LanguageContext";
import { Skeleton } from "@/components/ui/skeleton";
import type { ApplicationsAnalyticsSummary } from "@/lib/analytics";
import { stageLabelKey } from "./analytics-derive";

type AnalyticsFunnelProps = {
  funnel?: ApplicationsAnalyticsSummary["funnel"];
  loading?: boolean;
};

export default function AnalyticsFunnel({
  funnel,
  loading,
}: AnalyticsFunnelProps) {
  const { t } = useLanguage();

  const data =
    funnel?.map((row) => ({
      ...row,
      label: t(stageLabelKey(row.stage)),
      conversionLabel:
        row.conversionFromPrevious == null
          ? ""
          : t("analyticsDash.funnel.conversion", {
              pct: row.conversionFromPrevious,
            }),
    })) ?? [];

  return (
    <section className="rounded-md border border-border bg-card p-4 text-card-foreground">
      <h2 className="mb-4 text-h3 text-foreground">
        {t("analyticsDash.funnel.title")}
      </h2>
      {loading || !funnel ? (
        <Skeleton className="h-56 w-full" />
      ) : (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              layout="vertical"
              margin={{ top: 8, right: 48, left: 8, bottom: 8 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                horizontal={false}
                className="stroke-border"
              />
              <XAxis type="number" allowDecimals={false} className="text-caption" />
              <YAxis
                type="category"
                dataKey="label"
                width={88}
                tickLine={false}
                className="text-caption"
              />
              <Tooltip
                cursor={{ fill: "hsl(var(--muted))" }}
                contentStyle={{
                  background: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: 6,
                  fontSize: 12,
                }}
                formatter={(value, _name, item) => {
                  const conv = item?.payload?.conversionLabel as string;
                  const count = String(value ?? 0);
                  return conv ? [`${count} · ${conv}`, t("analyticsDash.funnel.count")] : [count, t("analyticsDash.funnel.count")];
                }}
              />
              <Bar
                dataKey="count"
                fill="hsl(var(--stage-screening))"
                radius={[0, 4, 4, 0]}
                maxBarSize={28}
              >
                <LabelList
                  dataKey="count"
                  position="right"
                  className="fill-foreground text-caption"
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
