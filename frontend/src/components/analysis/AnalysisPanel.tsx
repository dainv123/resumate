"use client";

import type { CompatibilityAnalysis } from "@/lib/cv";
import { useLanguage } from "@/contexts/LanguageContext";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  analysisListLabel,
  clampScore,
  scoreBand,
  scoreBandBadgeVariant,
} from "./analysis-derive";

type AnalysisPanelProps = {
  analysis: CompatibilityAnalysis | null;
};

export default function AnalysisPanel({ analysis }: AnalysisPanelProps) {
  const { t } = useLanguage();

  if (!analysis) {
    return (
      <p className="text-body-sm text-muted-foreground">{t("analysis.empty")}</p>
    );
  }

  const clamped = clampScore(analysis.score);
  const band = scoreBand(analysis.score);
  const strengths = analysis.strengths ?? [];
  const matchedSkills = analysis.matchedSkills ?? [];
  const missingSkills = analysis.missingSkills ?? [];
  const matchedExperience = analysis.matchedExperience ?? [];
  const missingRequirements = analysis.missingRequirements ?? [];
  const suggestions = analysis.suggestions ?? [];

  return (
    <div className="space-y-5">
      <div className="space-y-3">
        <div className="flex flex-wrap items-end gap-3">
          <p className="text-h2 tabular-nums text-foreground">
            {t("analysis.score.value", { score: clamped })}
          </p>
          <Badge variant={scoreBandBadgeVariant(band)}>
            {t(`analysis.score.band.${band}`)}
          </Badge>
        </div>
        <div
          role="progressbar"
          aria-valuenow={clamped}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={t("analysis.score.compatibility")}
          className="h-1.5 w-full overflow-hidden rounded-full bg-muted"
        >
          <div
            className="h-full bg-foreground"
            style={{ width: `${clamped}%` }}
          />
        </div>
      </div>

      <Separator />

      {strengths.length > 0 ? (
        <ListSection
          title={t("analysis.sections.strengths")}
          items={strengths}
        />
      ) : null}

      {matchedSkills.length > 0 ? (
        <ChipSection
          title={t("analysis.sections.matchedSkills")}
          items={matchedSkills}
          variant="success"
        />
      ) : null}

      {missingSkills.length > 0 ? (
        <ChipSection
          title={t("analysis.sections.missingSkills")}
          items={missingSkills}
          variant="warning"
        />
      ) : null}

      {matchedExperience.length > 0 ? (
        <ListSection
          title={t("analysis.sections.relevantExperience")}
          items={matchedExperience}
        />
      ) : null}

      {missingRequirements.length > 0 ? (
        <ListSection
          title={t("analysis.sections.missingRequirements")}
          items={missingRequirements}
        />
      ) : null}

      {suggestions.length > 0 ? (
        <ListSection
          title={t("analysis.sections.suggestions")}
          items={suggestions}
        />
      ) : null}
    </div>
  );
}

function ListSection({ title, items }: { title: string; items: unknown[] }) {
  return (
    <div className="space-y-2">
      <h3 className="text-body-sm font-medium text-foreground">{title}</h3>
      <ul className="space-y-1.5 text-body-sm text-muted-foreground">
        {items.map((item, index) => (
          <li key={index}>{analysisListLabel(item)}</li>
        ))}
      </ul>
    </div>
  );
}

function ChipSection({
  title,
  items,
  variant,
}: {
  title: string;
  items: unknown[];
  variant: "success" | "warning";
}) {
  return (
    <div className="space-y-2">
      <h3 className="text-body-sm font-medium text-foreground">{title}</h3>
      <div className="flex flex-wrap gap-1.5">
        {items.map((item, index) => (
          <Badge key={index} variant={variant} className="font-medium">
            {analysisListLabel(item)}
          </Badge>
        ))}
      </div>
    </div>
  );
}
