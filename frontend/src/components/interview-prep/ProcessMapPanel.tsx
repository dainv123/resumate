"use client";

// Data contract (READ-ONLY): ProcessMap from lib/interview-prep.

import { GitBranch, Clock } from "lucide-react";
import { ProcessMap } from "@/lib/interview-prep";
import { useLanguage } from "@/contexts/LanguageContext";
import { Card } from "@/components/ui/card";

interface ProcessMapPanelProps {
  processMap: ProcessMap;
}

export default function ProcessMapPanel({ processMap }: ProcessMapPanelProps) {
  const { t } = useLanguage();
  const rounds = processMap.rounds ?? [];

  if (rounds.length === 0) return null;

  return (
    <Card className="h-full space-y-3 p-5 shadow-none">
      <h3 className="flex items-center gap-2 text-body-sm font-semibold text-foreground">
        <GitBranch className="h-4 w-4 text-foreground" aria-hidden />
        {t("interviewPrep.processMap.title")}
      </h3>
      <ul className="space-y-4">
        {rounds.map((round, index) => (
          <li key={`${round.type}-${index}`}>
            <div className="flex items-start justify-between gap-2">
              <p className="text-body-sm font-medium text-foreground">
                {round.label}
              </p>
              <span className="flex shrink-0 items-center gap-1 text-caption text-muted-foreground">
                <Clock className="h-3 w-3" aria-hidden />
                {round.durationMinutes} {t("interviewPrep.timeline.minutes")}
              </span>
            </div>
            {round.focusAreas?.length > 0 ? (
              <ul className="mt-2 flex flex-wrap gap-1.5">
                {round.focusAreas.map((area) => (
                  <li
                    key={area}
                    className="rounded-full bg-muted px-2 py-0.5 text-caption text-foreground"
                  >
                    {area}
                  </li>
                ))}
              </ul>
            ) : null}
          </li>
        ))}
      </ul>
    </Card>
  );
}
