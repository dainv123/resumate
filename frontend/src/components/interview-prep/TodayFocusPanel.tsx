"use client";

// Data contract (READ-ONLY): PrepDay[], QuestionAssignment[] from lib/interview-prep;
// findTodayPrepDay / getLastMockScore / sortAssignmentsForPractice from lib/interview-prep-utils.

import { CalendarCheck, Play, RotateCcw, Target } from "lucide-react";
import {
  PrepDay,
  QuestionAssignment,
} from "@/lib/interview-prep";
import {
  findTodayPrepDay,
  getLastMockScore,
  sortAssignmentsForPractice,
} from "@/lib/interview-prep-utils";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/card";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface TodayFocusPanelProps {
  roadmap: PrepDay[];
  assignments: Array<QuestionAssignment & { label?: string }>;
  daysUntilInterview: number;
  onPracticeQuestion: (assignmentId: string) => void;
  onStartSession?: () => void;
}

export default function TodayFocusPanel({
  roadmap,
  assignments,
  daysUntilInterview,
  onPracticeQuestion,
  onStartSession,
}: TodayFocusPanelProps) {
  const { t } = useLanguage();
  const todayDay = findTodayPrepDay(roadmap);
  const pendingTasks = todayDay?.tasks.filter((task) => !task.done) ?? [];
  const practiceQueue = (
    sortAssignmentsForPractice(assignments) as Array<
      QuestionAssignment & { label?: string }
    >
  ).slice(0, 3);
  const weakCount = assignments.filter((a) => {
    const score = getLastMockScore(a);
    return score != null && score < 7;
  }).length;

  return (
    <Card className="space-y-4 p-5 shadow-none">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="flex items-center gap-2 text-body-sm font-semibold text-foreground">
            <CalendarCheck
              className="h-4 w-4 text-muted-foreground"
              aria-hidden
            />
            {t("interviewPrep.today.title")}
          </h3>
          <p className="mt-1 text-caption text-muted-foreground">
            {daysUntilInterview === 0
              ? t("interviewPrep.today.interviewToday")
              : t("interviewPrep.today.daysLeft", {
                  days: daysUntilInterview,
                })}
          </p>
          {todayDay ? (
            <p className="mt-1 text-caption font-medium text-foreground">
              {todayDay.theme}
            </p>
          ) : null}
        </div>
        {onStartSession && practiceQueue.length > 0 ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                size="icon-sm"
                variant="primary"
                aria-label={t("interviewPrep.today.startSession")}
                onClick={onStartSession}
              >
                <Play className="h-4 w-4" aria-hidden />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              {t("interviewPrep.today.startSession")}
            </TooltipContent>
          </Tooltip>
        ) : null}
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div>
          <p className="mb-2 text-caption font-medium text-foreground">
            {t("interviewPrep.today.tasks")}
          </p>
          {pendingTasks.length === 0 ? (
            <p className="text-caption text-muted-foreground">
              {t("interviewPrep.today.noTasks")}
            </p>
          ) : (
            <ul className="space-y-2">
              {pendingTasks.slice(0, 4).map((task) => (
                <li
                  key={task.id}
                  className="flex items-start gap-2 text-caption text-muted-foreground"
                >
                  <span
                    className={cn(
                      "mt-0.5 h-2 w-2 shrink-0 rounded-full",
                      task.priority === "P1"
                        ? "bg-destructive"
                        : task.priority === "P2"
                          ? "bg-stage-interview"
                          : "bg-muted-foreground/40",
                    )}
                    aria-hidden
                  />
                  <span>{task.title}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <p className="mb-2 flex items-center gap-1 text-caption font-medium text-foreground">
            <Target className="h-3.5 w-3.5" aria-hidden />
            {t("interviewPrep.today.practiceNext")}
          </p>
          {practiceQueue.length === 0 ? (
            <p className="text-caption text-muted-foreground">
              {t("interviewPrep.today.allPracticed")}
            </p>
          ) : (
            <ul className="space-y-2">
              {practiceQueue.map((a) => {
                const score = getLastMockScore(a);
                const label =
                  score != null
                    ? t("interviewPrep.today.retry")
                    : t("interviewPrep.questions.practice");
                return (
                  <li
                    key={a.id}
                    className="flex items-center justify-between gap-2"
                  >
                    <p className="line-clamp-2 flex-1 text-caption text-muted-foreground">
                      {a.question ?? a.label ?? a.questionId}
                    </p>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          type="button"
                          size="icon-sm"
                          variant="outline"
                          className="shrink-0"
                          aria-label={label}
                          onClick={() => onPracticeQuestion(a.id)}
                        >
                          {score != null ? (
                            <RotateCcw className="h-4 w-4" aria-hidden />
                          ) : (
                            <Play className="h-4 w-4" aria-hidden />
                          )}
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>{label}</TooltipContent>
                    </Tooltip>
                  </li>
                );
              })}
            </ul>
          )}
          {weakCount > 0 ? (
            <p className="mt-2 text-caption text-muted-foreground">
              {t("interviewPrep.today.weakCount", { count: weakCount })}
            </p>
          ) : null}
        </div>
      </div>
    </Card>
  );
}
