"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ExternalLink,
  FileText,
  Gauge,
  MoreHorizontal,
  Wand2,
  type LucideIcon,
} from "lucide-react";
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
  jobsActionBadgeVariant,
  type JobsAction,
  type JobsRow,
} from "./jobs-derive";
import type { JobsDetailPayload } from "./JobsDetailDrawer";

const ACTION_ICONS: Record<JobsAction, LucideIcon> = {
  analyze: Gauge,
  "cover-letter": FileText,
  tailor: Wand2,
};

type JobsTableProps = {
  rows: JobsRow[];
  loading?: boolean;
  selected: Set<string>;
  onToggle: (id: string) => void;
  onToggleAll: (ids: string[]) => void;
  onCopyLink: (row: JobsRow) => void;
  onOpenDetail: (detail: JobsDetailPayload) => void;
};

function resultLabel(
  row: JobsRow,
  t: (key: string, vars?: Record<string, string | number>) => string
) {
  switch (row.action) {
    case "analyze":
      return row.score != null
        ? t("jobs.result.score", { score: row.score })
        : "-";
    case "cover-letter":
      return t("jobs.result.letterReady");
    case "tailor":
      return t("jobs.result.cvReady");
    default: {
      const _exhaustive: never = row.action;
      return _exhaustive;
    }
  }
}

export default function JobsTable({
  rows,
  loading,
  selected,
  onToggle,
  onToggleAll,
  onCopyLink,
  onOpenDetail,
}: JobsTableProps) {
  const { t, language } = useLanguage();
  const router = useRouter();
  const allIds = rows.map((r) => r.id);
  const allSelected = allIds.length > 0 && allIds.every((id) => selected.has(id));
  const dateFmt = new Intl.DateTimeFormat(
    language === "vi" ? "vi-VN" : "en-US",
    { dateStyle: "medium", timeStyle: "short" }
  );

  if (loading) {
    return (
      <div className="space-y-2 py-2" aria-busy="true" aria-label={t("jobs.title")}>
        {Array.from({ length: 7 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3">
            <Skeleton className="h-4 w-4 shrink-0" />
            <Skeleton className="h-10 w-full" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[720px] border-collapse text-left text-body">
        <thead>
          <tr className="border-b border-border text-caption text-muted-foreground">
            <th className="w-10 py-3 pr-2 font-medium">
              <input
                type="checkbox"
                className="h-4 w-4 rounded-sm border border-input accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                checked={allSelected}
                onChange={() => onToggleAll(allIds)}
                aria-label={t("common.selectAll")}
              />
            </th>
            <th className="px-2 py-3 font-medium">{t("jobs.columns.date")}</th>
            <th className="px-2 py-3 font-medium">{t("jobs.columns.action")}</th>
            <th className="px-2 py-3 font-medium">{t("jobs.columns.job")}</th>
            <th className="px-2 py-3 font-medium">{t("jobs.columns.cv")}</th>
            <th className="px-2 py-3 font-medium">{t("jobs.columns.result")}</th>
            <th className="px-2 py-3 font-medium text-right">
              {t("jobs.columns.actions")}
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const tailorHref = buildJobTailorLink(row);
            return (
              <tr
                key={row.id}
                className="border-b border-border hover:bg-accent/40"
              >
                <td className="py-3 pr-2 align-middle">
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded-sm border border-input accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    checked={selected.has(row.id)}
                    onChange={() => onToggle(row.id)}
                    aria-label={row.jobTitle}
                  />
                </td>
                <td className="whitespace-nowrap px-2 py-3 text-body-sm text-muted-foreground align-middle">
                  {dateFmt.format(new Date(row.createdAt))}
                </td>
                <td className="px-2 py-3 align-middle">
                  <Badge
                    variant={jobsActionBadgeVariant(row.action)}
                    icon={ACTION_ICONS[row.action]}
                  >
                    {t(`jobs.action.${row.action}`)}
                  </Badge>
                </td>
                <td className="max-w-[220px] px-2 py-3 align-middle">
                  <button
                    type="button"
                    className="max-w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    disabled={!row.jobDescription && !row.jobDescriptionId}
                    onClick={() =>
                      onOpenDetail({
                        kind: "jd",
                        title: row.jobTitle,
                        company: row.company,
                        body: row.jobDescription || "-",
                      })
                    }
                  >
                    <TruncatedTooltip
                      text={row.jobTitle}
                      className="font-medium text-foreground hover:underline"
                    />
                    {row.company ? (
                      <TruncatedTooltip
                        text={row.company}
                        className="text-caption text-muted-foreground"
                      />
                    ) : null}
                  </button>
                </td>
                <td className="max-w-[160px] px-2 py-3 text-body-sm text-foreground align-middle">
                  <TruncatedTooltip text={row.cvLabel} />
                </td>
                <td className="whitespace-nowrap px-2 py-3 text-body-sm text-muted-foreground align-middle">
                  {resultLabel(row, t)}
                </td>
                <td className="px-2 py-3 align-middle">
                  <div className="flex items-center justify-end gap-1.5">
                    <Button asChild variant="table">
                      <Link href={tailorHref}>
                        <ExternalLink aria-hidden />
                        {t("jobs.row.openTailor")}
                      </Link>
                    </Button>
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
                        {(row.jobDescription || row.jobDescriptionId) && (
                          <DropdownMenuItem
                            onSelect={() =>
                              onOpenDetail({
                                kind: "jd",
                                title: row.jobTitle,
                                company: row.company,
                                body: row.jobDescription || "-",
                              })
                            }
                          >
                            {t("jobs.row.viewJd")}
                          </DropdownMenuItem>
                        )}
                        {row.analysis && (
                          <DropdownMenuItem
                            onSelect={() =>
                              onOpenDetail({
                                kind: "analysis",
                                analysis: row.analysis!,
                                jobTitle: row.jobTitle,
                                company: row.company,
                                tailorHref,
                              })
                            }
                          >
                            {t("jobs.row.viewAnalysis")}
                          </DropdownMenuItem>
                        )}
                        {row.coverLetter && (
                          <DropdownMenuItem
                            onSelect={() =>
                              onOpenDetail({
                                kind: "coverLetter",
                                body: row.coverLetter!,
                              })
                            }
                          >
                            {t("jobs.row.viewCoverLetter")}
                          </DropdownMenuItem>
                        )}
                        {row.tailoredCvId && (
                          <DropdownMenuItem
                            onSelect={() =>
                              router.push(`/dashboard/cv/${row.tailoredCvId}`)
                            }
                          >
                            {t("jobs.row.openTailoredCv")}
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuItem onSelect={() => onCopyLink(row)}>
                          {t("jobs.row.copyLink")}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
