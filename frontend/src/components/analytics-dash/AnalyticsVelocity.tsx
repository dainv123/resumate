"use client";

import {
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  YAxis,
} from "recharts";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { ApplicationsAnalyticsSummary } from "@/lib/analytics";

type AnalyticsVelocityProps = {
  velocity?: ApplicationsAnalyticsSummary["velocity"];
  loading?: boolean;
};

export default function AnalyticsVelocity({
  velocity,
  loading,
}: AnalyticsVelocityProps) {
  const { t } = useLanguage();
  const data =
    velocity?.sparkline.map((count, i) => ({
      i,
      count,
    })) ?? [];

  return (
    <Card>
      <CardHeader className="p-4 pb-2">
        {loading || !velocity ? (
          <Skeleton className="h-4 w-48" />
        ) : (
          <CardDescription className="text-foreground">
            {t("analyticsDash.velocity.avg", { n: velocity.avgPerWeek })}
          </CardDescription>
        )}
      </CardHeader>
      <CardContent className="p-4 pt-0">
        {loading || !velocity ? (
          <Skeleton className="h-14 w-full" />
        ) : (
          <div className="h-14 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data}>
                <YAxis hide domain={[0, "auto"]} />
                <Tooltip
                  contentStyle={{
                    background: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                  formatter={(value) => [
                    String(value ?? 0),
                    t("analyticsDash.velocity.week"),
                  ]}
                />
                <Line
                  type="monotone"
                  dataKey="count"
                  stroke="hsl(var(--primary))"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
