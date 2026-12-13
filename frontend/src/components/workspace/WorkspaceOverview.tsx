"use client";

import { useState } from "react";
import type { JobDescription } from "@/lib/cv";
import { useLanguage } from "@/contexts/LanguageContext";
import JdSourcePicker from "@/components/jobs/JdSourcePicker";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

type WorkspaceOverviewProps = {
  jobDescriptions: JobDescription[];
  selectedJdId: string | null;
  onSelectExistingJd: (jd: JobDescription) => void;
  onCreateJd: (data: {
    title: string;
    description: string;
    company?: string;
  }) => void;
  creatingJd?: boolean;
  jobDescription: string;
  canRun: boolean;
  running?: boolean;
  onAnalyze: (opts?: {
    forceNew?: boolean;
    jobTitle?: string;
    company?: string;
  }) => void;
  onTailor: () => void;
  onCoverLetter: (opts?: {
    forceNew?: boolean;
    jobTitle?: string;
    company?: string;
  }) => void;
  autoSelected?: boolean;
  selectedCvLabel?: string | null;
};

export default function WorkspaceOverview({
  jobDescriptions,
  selectedJdId,
  onSelectExistingJd,
  onCreateJd,
  creatingJd,
  jobDescription,
  canRun,
  running,
  onAnalyze,
  onTailor,
  onCoverLetter,
  autoSelected,
  selectedCvLabel,
}: WorkspaceOverviewProps) {
  const { t } = useLanguage();
  const [forceFieldsOpen, setForceFieldsOpen] = useState(false);
  const [forceTitle, setForceTitle] = useState("");
  const [forceCompany, setForceCompany] = useState("");

  return (
    <div
      className="space-y-4"
      role="tabpanel"
      aria-labelledby="workspace-tab-overview"
    >
      {selectedCvLabel ? (
        <p className="text-body-sm text-muted-foreground">
          {selectedCvLabel}
          {autoSelected ? (
            <span className="ml-2 rounded-sm border border-border px-1.5 py-0.5 text-caption text-foreground">
              {t("workspace.autoSelected")}
            </span>
          ) : null}
        </p>
      ) : null}

      <JdSourcePicker
        jobDescriptions={jobDescriptions}
        selectedJdId={selectedJdId}
        jobDescription={jobDescription}
        onSelectExistingJd={onSelectExistingJd}
        onCreateJd={onCreateJd}
        creatingJd={creatingJd}
      />

      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => onAnalyze()}
          disabled={!canRun || running}
        >
          {t("workspace.overview.analyze")}
        </Button>
        <Button
          type="button"
          variant="primary"
          onClick={onTailor}
          disabled={!canRun || running}
        >
          {t("workspace.overview.tailor")}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => onCoverLetter()}
          disabled={!canRun || running}
        >
          {t("workspace.overview.coverLetter")}
        </Button>
      </div>

      <div className="space-y-2 rounded-md border border-border p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-body-sm text-foreground">
            {t("workspace.overview.generateNewHeading")}
          </p>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setForceFieldsOpen((v) => !v)}
          >
            {forceFieldsOpen
              ? t("workspace.overview.hideFields")
              : t("workspace.overview.showFields")}
          </Button>
        </div>
        {forceFieldsOpen ? (
          <div className="grid gap-2 sm:grid-cols-2">
            <Input
              label={t("workspace.overview.newTitle")}
              value={forceTitle}
              onChange={(e) => setForceTitle(e.target.value)}
              placeholder={t("workspace.overview.newTitlePlaceholder")}
            />
            <Input
              label={t("workspace.overview.newCompany")}
              value={forceCompany}
              onChange={(e) => setForceCompany(e.target.value)}
              placeholder={t("workspace.overview.newCompanyPlaceholder")}
            />
          </div>
        ) : null}
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="table"
            size="sm"
            disabled={!canRun || running}
            onClick={() =>
              onAnalyze({
                forceNew: true,
                jobTitle: forceTitle.trim() || undefined,
                company: forceCompany.trim() || undefined,
              })
            }
          >
            {t("workspace.overview.generateNewAnalyze")}
          </Button>
          <Button
            type="button"
            variant="table"
            size="sm"
            disabled={!canRun || running}
            onClick={() =>
              onCoverLetter({
                forceNew: true,
                jobTitle: forceTitle.trim() || undefined,
                company: forceCompany.trim() || undefined,
              })
            }
          >
            {t("workspace.overview.generateNewCover")}
          </Button>
        </div>
      </div>
    </div>
  );
}
