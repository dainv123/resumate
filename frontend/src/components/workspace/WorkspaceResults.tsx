"use client";

import type { CompatibilityAnalysis, CV } from "@/lib/cv";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/Button";
import { TruncatedTooltip } from "@/components/ui/truncated-tooltip";
import CVDisplay from "@/components/cv/CVDisplay";
import { formatTrackedJdSubtitle } from "./workspace-derive";

type WorkspaceResultsProps = {
  selectedCv: CV | null;
  jobDescription: string;
  trackedJd: { title?: string; company?: string } | null;
  tailoredCv: CV | null;
  analysis: CompatibilityAnalysis | null;
  coverLetter: string;
  sessionNote: string;
  onOpenAnalysis: () => void;
  onOpenCoverLetter: () => void;
};

export default function WorkspaceResults({
  selectedCv,
  jobDescription,
  trackedJd,
  tailoredCv,
  analysis,
  coverLetter,
  sessionNote,
  onOpenAnalysis,
  onOpenCoverLetter,
}: WorkspaceResultsProps) {
  const { t } = useLanguage();
  const hasCover = Boolean(coverLetter.trim());
  const empty =
    !selectedCv &&
    !tailoredCv &&
    !analysis &&
    !hasCover &&
    !sessionNote &&
    !jobDescription.trim();

  const jobLabel =
    formatTrackedJdSubtitle(trackedJd) ||
    (jobDescription.trim()
      ? t("workspace.results.pastedJd")
      : t("workspace.results.statusMissing"));

  const analysisValue = analysis
    ? typeof analysis.score === "number"
      ? t("workspace.results.score", { score: analysis.score })
      : t("workspace.results.statusDone")
    : t("workspace.results.statusMissing");

  const rows: {
    key: string;
    item: string;
    value: string;
    action?: React.ReactNode;
  }[] = [
    {
      key: "cv",
      item: t("workspace.results.rowCv"),
      value: selectedCv?.originalFileName || t("workspace.results.statusMissing"),
    },
    {
      key: "job",
      item: t("workspace.results.rowJob"),
      value: jobLabel,
    },
    {
      key: "analysis",
      item: t("workspace.results.rowAnalysis"),
      value: analysisValue,
      action: analysis ? (
        <Button type="button" variant="outline" size="sm" onClick={onOpenAnalysis}>
          {t("workspace.results.openAnalysis")}
        </Button>
      ) : null,
    },
    {
      key: "tailor",
      item: t("workspace.results.rowTailor"),
      value:
        tailoredCv?.originalFileName || t("workspace.results.statusMissing"),
    },
    {
      key: "cover",
      item: t("workspace.results.rowCover"),
      value: hasCover
        ? t("workspace.results.statusDone")
        : t("workspace.results.statusMissing"),
      action: hasCover ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onOpenCoverLetter}
        >
          {t("workspace.results.openCoverLetter")}
        </Button>
      ) : null,
    },
    {
      key: "note",
      item: t("workspace.results.rowNote"),
      value: sessionNote.trim()
        ? sessionNote.trim()
        : t("workspace.results.statusMissing"),
    },
  ];

  return (
    <div
      className="space-y-4"
      role="tabpanel"
      aria-labelledby="workspace-tab-results"
    >
      {empty ? (
        <p className="text-body text-muted-foreground">
          {t("workspace.results.empty")}
        </p>
      ) : (
        <div className="overflow-x-auto rounded-sm border border-border">
          <table className="w-full min-w-[480px] text-left text-body-sm">
            <caption className="sr-only">
              {t("workspace.results.tableCaption")}
            </caption>
            <thead className="border-b border-border bg-muted/40">
              <tr>
                <th className="px-3 py-2 font-medium text-foreground">
                  {t("workspace.results.colItem")}
                </th>
                <th className="px-3 py-2 font-medium text-foreground">
                  {t("workspace.results.colValue")}
                </th>
                <th className="px-3 py-2 font-medium text-foreground">
                  {t("workspace.results.colAction")}
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.key} className="border-b border-border last:border-0">
                  <th
                    scope="row"
                    className="whitespace-nowrap px-3 py-2 font-medium text-muted-foreground"
                  >
                    {row.item}
                  </th>
                  <td className="max-w-md px-3 py-2 text-foreground">
                    <TruncatedTooltip text={row.value} />
                  </td>
                  <td className="px-3 py-2">{row.action ?? null}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tailoredCv ? (
        <CVDisplay cv={tailoredCv} mode="short" showActions={false} />
      ) : null}
    </div>
  );
}
