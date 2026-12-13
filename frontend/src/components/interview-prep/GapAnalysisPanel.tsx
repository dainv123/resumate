"use client";

// Data contract (READ-ONLY): InterviewPrepPlanDetail["gaps" | "compatibility"] from lib/interview-prep.

import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { GapPriority, InterviewPrepPlanDetail } from "@/lib/interview-prep";
import { useLanguage } from "@/contexts/LanguageContext";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

interface GapAnalysisPanelProps {
  gaps?: InterviewPrepPlanDetail["gaps"];
  compatibility?: InterviewPrepPlanDetail["compatibility"];
}

const priorityVariant: Record<
  GapPriority,
  "destructive" | "warning" | "muted"
> = {
  P1: "destructive",
  P2: "warning",
  P3: "muted",
};

export default function GapAnalysisPanel({
  gaps = [],
  compatibility,
}: GapAnalysisPanelProps) {
  const { t } = useLanguage();

  if (!gaps.length && !compatibility) return null;

  const topGaps = [...gaps]
    .sort((a, b) => {
      const order = { P1: 0, P2: 1, P3: 2 };
      return order[a.priority] - order[b.priority];
    })
    .slice(0, 6);

  return (
    <Card className="space-y-3 p-5 shadow-none">
      <h3 className="flex items-center gap-2 text-body-sm font-semibold text-foreground">
        <AlertTriangle className="h-4 w-4 text-muted-foreground" aria-hidden />
        {t("interviewPrep.gaps.title")}
      </h3>

      {compatibility ? (
        <div className="flex flex-wrap gap-6">
          <div>
            <p className="text-caption text-muted-foreground">
              {t("interviewPrep.gaps.cvFit")}
            </p>
            <p className="text-h2 font-semibold text-foreground">
              {compatibility.score}/10
            </p>
          </div>
          {compatibility.matchedSkills.length > 0 ? (
            <div className="min-w-[140px] flex-1">
              <p className="mb-1 flex items-center gap-1 text-caption text-muted-foreground">
                <CheckCircle2
                  className="h-3 w-3 text-foreground"
                  aria-hidden
                />
                {t("interviewPrep.gaps.matched")}
              </p>
              <p className="line-clamp-2 text-caption text-foreground">
                {compatibility.matchedSkills.slice(0, 8).join(", ")}
              </p>
            </div>
          ) : null}
        </div>
      ) : null}

      {topGaps.length > 0 ? (
        <ul className="space-y-2">
          {topGaps.map((gap) => (
            <li
              key={gap.skill}
              className="flex items-center justify-between gap-2 text-body-sm"
            >
              <span className="font-medium text-foreground">{gap.skill}</span>
              <Badge variant={priorityVariant[gap.priority]} className="shrink-0">
                {gap.priority}
              </Badge>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-body-sm text-muted-foreground">
          {t("interviewPrep.gaps.empty")}
        </p>
      )}
    </Card>
  );
}
