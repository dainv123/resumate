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
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
    <Card>
      <CardHeader className="p-4 pb-2">
        <CardTitle>{t("analyticsDash.funnel.title")}</CardTitle>
      </CardHeader>
      <CardContent className="p-4 pt-0">
        {loading || !funnel ? (
          <Skeleton className="h-44 w-full" />
        ) : (
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data}
                layout="vertical"
                margin={{ top: 4, right: 40, left: 4, bottom: 4 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  horizontal={false}
                  className="stroke-border"
                />
                <XAxis type="number" allowDecimals={false} hide />
                <YAxis
                  type="category"
                  dataKey="label"
                  width={80}
                  tickLine={false}
                  axisLine={false}
                  className="text-xs"
                />
                <Tooltip
                  cursor={{ fill: "hsl(var(--muted))" }}
                  contentStyle={{
                    background: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                  formatter={(value, _name, item) => {
                    const conv = item?.payload?.conversionLabel as string;
                    const count = String(value ?? 0);
                    return conv
                      ? [`${count} · ${conv}`, t("analyticsDash.funnel.count")]
                      : [count, t("analyticsDash.funnel.count")];
                  }}
                />
                <Bar
                  dataKey="count"
                  fill="hsl(var(--primary))"
                  radius={[0, 4, 4, 0]}
                  maxBarSize={22}
                >
                  <LabelList
                    dataKey="count"
                    position="right"
                    className="fill-foreground text-xs"
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
