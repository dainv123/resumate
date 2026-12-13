"use client";

import { useRouter } from "next/navigation";
import { MoreHorizontal } from "lucide-react";
import type { JobApplication } from "@/lib/job-applications";
import { useLanguage } from "@/contexts/LanguageContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { TruncatedTooltip } from "@/components/ui/truncated-tooltip";
import {
  buildJobTailorLink,
  jobApplicationStageBadgeVariant,
  jobApplicationStageIcon,
  type JdListRow,
} from "./jobs-derive";

type JobsJdTableProps = {
  rows: JdListRow[];
  applicationsByJd: Map<string, JobApplication>;
  loading?: boolean;
  onOpenDetail: (row: JdListRow) => void;
};

export default function JobsJdTable({
  rows,
  applicationsByJd,
  loading,
  onOpenDetail,
}: JobsJdTableProps) {
  const { t, language } = useLanguage();
  const router = useRouter();
  const locale = language === "vi" ? "vi-VN" : "en-US";

  if (loading) {
    return (
      <div className="space-y-2" aria-busy="true">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-12 w-full" />
        ))}
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-md border border-border">
      <table className="w-full min-w-[800px] text-left text-body-sm">
        <thead className="border-b border-border bg-muted/40">
          <tr>
            <th className="px-3 py-2 font-medium text-muted-foreground">
              {t("jobs.jdColumns.job")}
            </th>
            <th className="px-3 py-2 font-medium text-muted-foreground">
              {t("jobs.jdColumns.company")}
            </th>
            <th className="px-3 py-2 font-medium text-muted-foreground">
              {t("jobs.jdColumns.stage")}
            </th>
            <th className="px-3 py-2 font-medium text-muted-foreground">
              {t("jobs.jdColumns.updated")}
            </th>
            <th className="px-3 py-2 font-medium text-muted-foreground">
              {t("jobs.jdColumns.tailored")}
            </th>
            <th className="px-3 py-2 font-medium text-muted-foreground">
              {t("jobs.jdColumns.analyses")}
            </th>
            <th className="px-3 py-2 font-medium text-muted-foreground">
              {t("jobs.jdColumns.letters")}
            </th>
            <th className="px-3 py-2 font-medium text-muted-foreground">
              <span className="sr-only">{t("jobs.columns.actions")}</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const app = applicationsByJd.get(row.id);
            return (
              <tr
                key={row.id}
                className="cursor-pointer border-b border-border last:border-0 hover:bg-muted/30"
                onClick={() => onOpenDetail(row)}
              >
                <td className="max-w-[220px] px-3 py-2.5">
                  <TruncatedTooltip
                    as="span"
                    text={row.title}
                    className="font-medium text-foreground"
                  />
                </td>
                <td className="max-w-[160px] px-3 py-2.5 text-muted-foreground">
                  <TruncatedTooltip as="span" text={row.company || "-"} />
                </td>
                <td className="px-3 py-2.5">
                  {app ? (
                    <Badge
                      variant={jobApplicationStageBadgeVariant(app.stage)}
                      icon={jobApplicationStageIcon(app.stage)}
                    >
                      {t(`jobs.application.stages.${app.stage}`)}
                    </Badge>
                  ) : (
                    <span className="text-muted-foreground">
                      {t("jobs.application.none")}
                    </span>
                  )}
                </td>
                <td className="whitespace-nowrap px-3 py-2.5 text-muted-foreground">
                  {new Date(row.updatedAt).toLocaleDateString(locale)}
                </td>
                <td className="px-3 py-2.5 text-foreground">
                  {row.tailoredCount}
                </td>
                <td className="px-3 py-2.5 text-foreground">
                  {row.analysisCount}
                </td>
                <td className="px-3 py-2.5 text-foreground">
                  {row.letterCount}
                </td>
                <td
                  className="px-3 py-2.5"
                  onClick={(e) => e.stopPropagation()}
                >
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        type="button"
                        variant="table"
                        size="icon-sm"
                        aria-label={t("jobs.row.more")}
                      >
                        <MoreHorizontal />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onSelect={() => onOpenDetail(row)}>
                        {t("jobs.jdRow.view")}
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onSelect={() =>
                          router.push(
                            buildJobTailorLink({
                              jobDescriptionId: row.id,
                              cvId: undefined,
                            })
                          )
                        }
                      >
                        {t("jobs.row.openTailor")}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
