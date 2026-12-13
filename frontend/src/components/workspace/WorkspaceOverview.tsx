"use client";

import type { JobDescription } from "@/lib/cv";
import { useLanguage } from "@/contexts/LanguageContext";
import JdSourcePicker from "@/components/jobs/JdSourcePicker";
import { Button } from "@/components/ui/Button";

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
  autoSelected?: boolean;
  selectedCvLabel?: string | null;
  onChangeCv?: () => void;
};

export default function WorkspaceOverview({
  jobDescriptions,
  selectedJdId,
  onSelectExistingJd,
  onCreateJd,
  creatingJd,
  jobDescription,
  autoSelected,
  selectedCvLabel,
  onChangeCv,
}: WorkspaceOverviewProps) {
  const { t } = useLanguage();

  return (
    <div
      className="space-y-8"
      role="tabpanel"
      aria-labelledby="workspace-tab-overview"
    >
      <section className="space-y-3" aria-labelledby="workspace-section-cv">
        <h2
          id="workspace-section-cv"
          className="border-b border-border pb-2 text-base font-semibold tracking-tight text-foreground"
        >
          {t("workspace.overview.sectionCv")}
        </h2>
        {selectedCvLabel ? (
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-body-sm text-muted-foreground">
              {selectedCvLabel}
              {autoSelected ? (
                <span className="ml-2 rounded-sm border border-border px-1.5 py-0.5 text-caption text-foreground">
                  {t("workspace.autoSelected")}
                </span>
              ) : null}
            </p>
            {onChangeCv ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onChangeCv}
              >
                {t("workspace.overview.changeCv")}
              </Button>
            ) : null}
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-body-sm text-muted-foreground">
              {t("workspace.overview.noCv")}
            </p>
            {onChangeCv ? (
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={onChangeCv}
              >
                {t("workspace.overview.pickCv")}
              </Button>
            ) : null}
          </div>
        )}
      </section>

      <section className="space-y-3" aria-labelledby="workspace-section-jd">
        <h2
          id="workspace-section-jd"
          className="border-b border-border pb-2 text-base font-semibold tracking-tight text-foreground"
        >
          {t("workspace.overview.sectionJd")}
        </h2>
        <JdSourcePicker
          jobDescriptions={jobDescriptions}
          selectedJdId={selectedJdId}
          jobDescription={jobDescription}
          onSelectExistingJd={onSelectExistingJd}
          onCreateJd={onCreateJd}
          creatingJd={creatingJd}
        />
      </section>
    </div>
  );
}
