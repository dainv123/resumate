"use client";

import {
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  YAxis,
} from "recharts";
import { useLanguage } from "@/contexts/LanguageContext";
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
    <section className="rounded-md border border-border bg-card p-4 text-card-foreground">
      {loading || !velocity ? (
        <div className="space-y-3">
          <Skeleton className="h-4 w-56" />
          <Skeleton className="h-16 w-full" />
        </div>
      ) : (
        <>
          <p className="text-body text-foreground">
            {t("analyticsDash.velocity.avg", { n: velocity.avgPerWeek })}
          </p>
          <div className="mt-3 h-16 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data}>
                <YAxis hide domain={[0, "auto"]} />
                <Tooltip
                  contentStyle={{
                    background: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: 6,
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
                  stroke="hsl(var(--stage-offer))"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
    </section>
  );
}
