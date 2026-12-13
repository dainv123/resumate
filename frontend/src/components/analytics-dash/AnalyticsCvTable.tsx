"use client";

import { useLanguage } from "@/contexts/LanguageContext";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { TruncatedTooltip } from "@/components/ui/truncated-tooltip";
import { cn } from "@/lib/utils";
import type { ApplicationsAnalyticsSummary } from "@/lib/analytics";

type AnalyticsCvTableProps = {
  rows?: ApplicationsAnalyticsSummary["cvPerformance"];
  loading?: boolean;
};

export default function AnalyticsCvTable({
  rows,
  loading,
}: AnalyticsCvTableProps) {
  const { t } = useLanguage();

  return (
    <section className="rounded-md border border-border bg-card text-card-foreground">
      <div className="border-b border-border px-4 py-3">
        <h2 className="text-h3 text-foreground">
          {t("analyticsDash.cvTable.title")}
        </h2>
      </div>

      {loading || !rows ? (
        <div className="space-y-2 p-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </div>
      ) : (
        <>
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[520px] text-left text-body-sm">
              <thead>
                <tr className="border-b border-border text-caption text-muted-foreground">
                  <th className="px-4 py-2 font-medium">
                    {t("analyticsDash.cvTable.cv")}
                  </th>
                  <th className="px-4 py-2 font-medium">
                    {t("analyticsDash.cvTable.applications")}
                  </th>
                  <th className="px-4 py-2 font-medium">
                    {t("analyticsDash.cvTable.responses")}
                  </th>
                  <th className="px-4 py-2 font-medium">
                    {t("analyticsDash.cvTable.responseRate")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr
                    key={row.cvId ?? row.cvLabel}
                    className={cn(
                      "border-b border-border last:border-0",
                      row.isBest && "bg-primary/5"
                    )}
                  >
                    <td className="max-w-[240px] px-4 py-2.5">
                      <div className="flex min-w-0 items-center gap-2">
                        <TruncatedTooltip
                          text={row.cvLabel}
                          className="font-medium text-foreground"
                        />
                        {row.isBest ? (
                          <Badge variant="success">
                            {t("analyticsDash.cvTable.best")}
                          </Badge>
                        ) : null}
                      </div>
                    </td>
                    <td className="px-4 py-2.5 tabular-nums text-foreground">
                      {row.applications}
                    </td>
                    <td className="px-4 py-2.5 tabular-nums text-foreground">
                      {row.responses}
                    </td>
                    <td className="px-4 py-2.5 tabular-nums text-foreground">
                      {row.responseRate}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="divide-y divide-border md:hidden">
            {rows.map((row) => (
              <li
                key={row.cvId ?? row.cvLabel}
                className={cn("space-y-1 px-4 py-3", row.isBest && "bg-primary/5")}
              >
                <div className="flex items-center gap-2">
                  <TruncatedTooltip
                    text={row.cvLabel}
                    className="font-medium text-foreground"
                  />
                  {row.isBest ? (
                    <Badge variant="success">
                      {t("analyticsDash.cvTable.best")}
                    </Badge>
                  ) : null}
                </div>
                <p className="text-caption text-muted-foreground">
                  {t("analyticsDash.cvTable.mobileMeta", {
                    apps: row.applications,
                    responses: row.responses,
                    rate: row.responseRate,
                  })}
                </p>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
