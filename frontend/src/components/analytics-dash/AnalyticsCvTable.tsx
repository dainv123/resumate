"use client";

import { useLanguage } from "@/contexts/LanguageContext";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
    <Card>
      <CardHeader className="p-4 pb-2">
        <CardTitle>{t("analyticsDash.cvTable.title")}</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {loading || !rows ? (
          <div className="space-y-2 p-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-9 w-full" />
            ))}
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[480px] text-left text-sm">
                <thead>
                  <tr className="border-b text-xs text-muted-foreground">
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
                        "border-b last:border-0",
                        row.isBest && "bg-muted/50"
                      )}
                    >
                      <td className="max-w-[220px] px-4 py-2">
                        <div className="flex min-w-0 items-center gap-2">
                          <TruncatedTooltip
                            text={row.cvLabel}
                            className="font-medium"
                          />
                          {row.isBest ? (
                            <Badge variant="secondary">
                              {t("analyticsDash.cvTable.best")}
                            </Badge>
                          ) : null}
                        </div>
                      </td>
                      <td className="px-4 py-2 tabular-nums">
                        {row.applications}
                      </td>
                      <td className="px-4 py-2 tabular-nums">
                        {row.responses}
                      </td>
                      <td className="px-4 py-2 tabular-nums">
                        {row.responseRate}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <ul className="divide-y md:hidden">
              {rows.map((row) => (
                <li
                  key={row.cvId ?? row.cvLabel}
                  className={cn(
                    "space-y-1 px-4 py-3",
                    row.isBest && "bg-muted/50"
                  )}
                >
                  <div className="flex items-center gap-2">
                    <TruncatedTooltip
                      text={row.cvLabel}
                      className="font-medium"
                    />
                    {row.isBest ? (
                      <Badge variant="secondary">
                        {t("analyticsDash.cvTable.best")}
                      </Badge>
                    ) : null}
                  </div>
                  <p className="text-xs text-muted-foreground">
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
      </CardContent>
    </Card>
  );
}
