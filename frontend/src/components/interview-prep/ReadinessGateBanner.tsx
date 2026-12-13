"use client";

// Data contract (READ-ONLY): ReadinessGate from lib/interview-prep.

import { Target } from "lucide-react";
import { ReadinessGate } from "@/lib/interview-prep";
import { useLanguage } from "@/contexts/LanguageContext";

interface ReadinessGateBannerProps {
  gate: ReadinessGate;
}

export default function ReadinessGateBanner({ gate }: ReadinessGateBannerProps) {
  const { t } = useLanguage();

  if (gate.isReady) {
    return (
      <p className="text-body-sm text-foreground">
        {t("interviewPrep.hero.statusReady")}
      </p>
    );
  }

  return (
    <div className="flex items-start gap-2">
      <Target
        className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground"
        aria-hidden
      />
      <div className="min-w-0">
        <p className="text-body-sm font-medium text-foreground">
          {t("interviewPrep.readinessGate.notReady", {
            threshold: gate.threshold,
            points: gate.pointsToGo,
          })}
        </p>
        {gate.nextActions.length > 0 ? (
          <ul className="mt-2 list-inside list-disc space-y-1 text-caption text-muted-foreground">
            {gate.nextActions.map((action) => (
              <li key={action}>{action}</li>
            ))}
          </ul>
        ) : null}
      </div>
    </div>
  );
}
