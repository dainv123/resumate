"use client";

// Data contract (READ-ONLY): ReadinessBreakdown, ReadinessGate from lib/interview-prep.
// Hero already shows the readiness ring — this panel is breakdown + next actions only.

import { useLanguage } from "@/contexts/LanguageContext";
import { ReadinessBreakdown, ReadinessGate } from "@/lib/interview-prep";
import ReadinessGateBanner from "@/components/interview-prep/ReadinessGateBanner";
import { Card } from "@/components/ui/card";

interface ReadinessRingProps {
  score: number;
  breakdown?: ReadinessBreakdown;
  isReady?: boolean;
  nextActions?: string[];
  readinessGate?: ReadinessGate;
}

export default function ReadinessRing({
  score,
  breakdown,
  isReady,
  nextActions = [],
  readinessGate,
}: ReadinessRingProps) {
  const { t } = useLanguage();

  return (
    <Card className="space-y-4 p-5 shadow-none">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-body-sm font-semibold text-foreground">
          {t("interviewPrep.readiness.title")}
        </h3>
        <p className="text-caption text-muted-foreground">
          <span className="font-semibold text-foreground">{score}</span>/100
        </p>
      </div>
      {readinessGate ? <ReadinessGateBanner gate={readinessGate} /> : null}
      {breakdown ? (
        <div className="space-y-2">
          {(
            [
              ["compatibility", breakdown.compatibility],
              ["questionCoverage", breakdown.questionCoverage],
              ["starReadiness", breakdown.starReadiness],
              ["companyResearch", breakdown.companyResearch],
              ["mockPerformance", breakdown.mockPerformance],
            ] as const
          ).map(([key, value]) => (
            <div key={key}>
              <div className="mb-0.5 flex justify-between text-caption text-muted-foreground">
                <span>{t(`interviewPrep.readiness.${key}`)}</span>
                <span>{value}%</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{ width: `${value}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      ) : null}
      {isReady ? (
        <p className="text-body-sm font-medium text-foreground">
          {t("interviewPrep.hero.statusReady")}
        </p>
      ) : nextActions.length > 0 ? (
        <ul className="list-inside list-disc space-y-1 text-caption text-muted-foreground">
          {nextActions.map((action) => (
            <li key={action}>{action}</li>
          ))}
        </ul>
      ) : null}
    </Card>
  );
}
