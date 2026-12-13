"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Lock, Play, Timer } from "lucide-react";
import {
  GapPriority,
  MockEvaluation,
  PrepLimits,
  QuestionAssignment,
} from "@/lib/interview-prep";
import {
  composeStarAnswer,
  isBehavioralCategory,
  pickSessionAssignmentIds,
  sortAssignmentsForPractice,
} from "@/lib/interview-prep-utils";
import { useLanguage } from "@/contexts/LanguageContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/Button";
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Textarea } from "@/components/ui/Input";
import { Label } from "@/components/ui/label";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import ProUpgradeModal, {
  ProUpgradeReason,
} from "@/components/interview-prep/ProUpgradeModal";
import { cn } from "@/lib/utils";

const priorityVariant: Record<
  GapPriority,
  "destructive" | "warning" | "muted"
> = {
  P1: "destructive",
  P2: "warning",
  P3: "muted",
};

interface QuestionBankPanelProps {
  assignments: Array<QuestionAssignment & { label?: string }>;
  limits?: PrepLimits;
  onMockSubmit: (
    assignmentId: string,
    answer: string,
  ) => Promise<MockEvaluation | undefined>;
  mockLoading?: boolean;
  initialActiveId?: string | null;
  onInitialActiveHandled?: () => void;
  sessionRequest?: boolean;
  onSessionRequestHandled?: () => void;
}

function MockFeedbackBody({ evaluation }: { evaluation: MockEvaluation }) {
  const { t } = useLanguage();

  return (
    <div className="mb-4 space-y-3 rounded-md border border-border bg-muted/40 p-3">
      <p className="text-sm font-semibold text-foreground">
        {t("interviewPrep.mock.resultScore").replace(
          "{{score}}",
          String(evaluation.score),
        )}
      </p>
      {evaluation.feedback && (
        <p className="text-sm text-muted-foreground whitespace-pre-wrap">
          {evaluation.feedback}
        </p>
      )}
      {evaluation.matchedCriteria.length > 0 && (
        <div>
          <p className="text-xs font-medium text-foreground mb-1">
            {t("interviewPrep.mock.matched")}
          </p>
          <ul className="text-xs text-muted-foreground list-disc pl-4 space-y-0.5">
            {evaluation.matchedCriteria.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      )}
      {evaluation.missingCriteria.length > 0 && (
        <div>
          <p className="mb-1 text-caption font-medium text-foreground">
            {t("interviewPrep.mock.missing")}
          </p>
          <ul className="text-xs text-muted-foreground list-disc pl-4 space-y-0.5">
            {evaluation.missingCriteria.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      )}
      {evaluation.improvedAnswerOutline &&
        evaluation.improvedAnswerOutline.length > 0 && (
          <div>
            <p className="text-xs font-medium text-foreground mb-1">
              {t("interviewPrep.mock.improvedOutline")}
            </p>
            <ul className="text-xs text-muted-foreground list-disc pl-4 space-y-0.5">
              {evaluation.improvedAnswerOutline.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        )}
      {evaluation.followUpQuestion && (
        <div className="rounded-md border border-border bg-background p-2">
          <p className="text-xs font-medium text-foreground">
            {t("interviewPrep.mock.followUpPrompt")}
          </p>
          <p className="text-xs text-muted-foreground mt-1">{evaluation.followUpQuestion}</p>
        </div>
      )}
    </div>
  );
}

function QuestionHintsBlock({
  hints,
}: {
  hints: NonNullable<QuestionAssignment["hints"]>;
}) {
  const { t } = useLanguage();

  return (
    <div className="mt-2 space-y-2 text-caption text-muted-foreground">
      <p className="font-medium text-foreground">
        {t("interviewPrep.questions.hintsTitle")}
      </p>
      {hints.sampleAnswerOutline.length > 0 && (
        <ul className="list-disc pl-4 space-y-0.5">
          {hints.sampleAnswerOutline.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      )}
      {hints.followUpQuestions.length > 0 && (
        <div>
          <p className="font-medium text-foreground mt-1">
            {t("interviewPrep.questions.followUps")}
          </p>
          <ul className="list-disc pl-4 space-y-0.5">
            {hints.followUpQuestions.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

const EMPTY_STAR = { situation: "", task: "", action: "", result: "" };

export default function QuestionBankPanel({
  assignments,
  limits,
  onMockSubmit,
  mockLoading,
  initialActiveId,
  onInitialActiveHandled,
  sessionRequest,
  onSessionRequestHandled,
}: QuestionBankPanelProps) {
  const { t } = useLanguage();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [sessionQueue, setSessionQueue] = useState<string[]>([]);
  const [answer, setAnswer] = useState("");
  const [starFields, setStarFields] = useState(EMPTY_STAR);
  const [useStarMode, setUseStarMode] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const [lastEvaluation, setLastEvaluation] = useState<MockEvaluation | null>(
    null,
  );
  const [showResult, setShowResult] = useState(false);
  const [upgradeReason, setUpgradeReason] = useState<ProUpgradeReason | null>(
    null,
  );

  const sorted = useMemo(
    () =>
      sortAssignmentsForPractice(assignments) as Array<
        QuestionAssignment & { label?: string }
      >,
    [assignments],
  );

  const mockEnabled = limits?.mockDrillsEnabled ?? true;
  const lockedCount = limits?.lockedQuestionCount ?? 0;
  const totalCount = limits?.totalQuestions ?? assignments.length;

  const active = assignments.find((a) => a.id === activeId);
  const lastScore = active?.mockScores?.[active.mockScores.length - 1];
  const prepMinutes = active?.prepTimeMinutes ?? 3;

  const resetMockState = () => {
    setAnswer("");
    setStarFields(EMPTY_STAR);
    setUseStarMode(false);
    setSecondsLeft(null);
    setLastEvaluation(null);
    setShowResult(false);
  };

  const openMock = (id: string) => {
    if (!mockEnabled) {
      setUpgradeReason("mockDrills");
      return;
    }
    const item = assignments.find((a) => a.id === id);
    setActiveId(id);
    resetMockState();
    setUseStarMode(isBehavioralCategory(item?.category));
    setSecondsLeft((item?.prepTimeMinutes ?? 3) * 60);
  };

  const startSession = () => {
    const queue = pickSessionAssignmentIds(assignments);
    if (!queue.length) return;
    setSessionQueue(queue.slice(1));
    openMock(queue[0]);
  };

  useEffect(() => {
    if (!initialActiveId) return;
    openMock(initialActiveId);
    onInitialActiveHandled?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialActiveId]);

  useEffect(() => {
    if (!sessionRequest) return;
    startSession();
    onSessionRequestHandled?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionRequest]);

  useEffect(() => {
    if (secondsLeft == null || secondsLeft <= 0) return;
    const id = window.setInterval(() => {
      setSecondsLeft((s) => (s == null || s <= 1 ? 0 : s - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [secondsLeft]);

  const advanceSession = () => {
    if (sessionQueue.length === 0) {
      setActiveId(null);
      resetMockState();
      return;
    }
    const [next, ...rest] = sessionQueue;
    setSessionQueue(rest);
    openMock(next);
  };

  const buildAnswer = () =>
    useStarMode ? composeStarAnswer(starFields) : answer;

  const handleSubmit = async () => {
    if (!activeId) return;
    const text = buildAnswer().trim();
    if (!text) return;
    const evaluation = await onMockSubmit(activeId, text);
    if (evaluation) {
      setLastEvaluation(evaluation);
      setShowResult(true);
      setSecondsLeft(null);
    }
  };

  const closeMockModal = () => {
    setActiveId(null);
    setSessionQueue([]);
    resetMockState();
  };

  const formatTimer = (total: number) => {
    const m = Math.floor(total / 60);
    const s = total % 60;
    return `${m}:${String(s).padStart(2, "0")}`;
  };

  return (
    <>
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-body-sm font-semibold text-foreground">
            {t("interviewPrep.questions.title")}
          </h3>
          {sorted.length > 0 ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  size="icon-sm"
                  variant="outline"
                  aria-label={t("interviewPrep.today.startSession")}
                  onClick={startSession}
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
        <p className="text-caption text-muted-foreground">
          {t("interviewPrep.questions.visibleCount")
            .replace("{{visible}}", String(assignments.length))
            .replace("{{total}}", String(totalCount))}
        </p>
        <ul className="space-y-4">
          {sorted.map((a, index) => {
            const score = a.mockScores?.[a.mockScores.length - 1]?.score;
            const displayQuestion = a.question ?? a.label ?? a.questionId;
            const practiceLabel = mockEnabled
              ? t("interviewPrep.questions.practice")
              : t("interviewPrep.questions.practiceLocked");
            return (
              <li key={a.id}>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-body-sm text-foreground">
                        <span className="tabular-nums text-muted-foreground">
                          {index + 1}.
                        </span>{" "}
                        {displayQuestion}
                      </p>
                      {a.category ? (
                        <Badge variant="secondary">{a.category}</Badge>
                      ) : null}
                      <Badge variant={priorityVariant[a.priority]}>
                        {a.priority}
                      </Badge>
                      {score != null ? (
                        <Badge
                          variant={score >= 7 ? "success" : "muted"}
                        >
                          {t("interviewPrep.questions.score").replace(
                            "{{score}}",
                            String(score),
                          )}
                        </Badge>
                      ) : null}
                    </div>
                  </div>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        type="button"
                        size="icon-sm"
                        variant="outline"
                        className="shrink-0"
                        aria-label={practiceLabel}
                        onClick={() => openMock(a.id)}
                      >
                        {mockEnabled ? (
                          <Play className="h-4 w-4" aria-hidden />
                        ) : (
                          <Lock className="h-4 w-4" aria-hidden />
                        )}
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>{practiceLabel}</TooltipContent>
                  </Tooltip>
                </div>
                {a.hints ? <QuestionHintsBlock hints={a.hints} /> : null}
              </li>
            );
          })}
        </ul>
        {lockedCount > 0 ? (
          <button
            type="button"
            onClick={() => setUpgradeReason("questions")}
            className="flex w-full items-center justify-center gap-2 rounded-md border border-dashed border-border bg-muted/40 p-3 text-body-sm text-muted-foreground transition-colors hover:border-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Lock className="h-4 w-4" aria-hidden />
            {t("interviewPrep.questions.locked").replace(
              "{{count}}",
              String(lockedCount),
            )}
          </button>
        ) : null}
      </section>

      <Drawer
        open={!!activeId}
        onOpenChange={(open) => {
          if (!open) closeMockModal();
        }}
      >
        <DrawerContent className="flex max-h-[90vh] w-full flex-col">
          <DrawerHeader>
            <DrawerTitle>{t("interviewPrep.mock.title")}</DrawerTitle>
          </DrawerHeader>
          <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 pb-2">
            <p className="text-body-sm font-medium text-foreground">
              {active?.question ?? active?.label ?? active?.questionId}
            </p>

            {secondsLeft != null && !showResult ? (
              <div
                className={cn(
                  "flex items-center gap-2 text-caption",
                  secondsLeft <= 30
                    ? "text-destructive"
                    : "text-muted-foreground",
                )}
              >
                <Timer className="h-3.5 w-3.5" aria-hidden />
                {t("interviewPrep.mock.timer").replace(
                  "{{time}}",
                  formatTimer(secondsLeft),
                )}
                <span className="text-muted-foreground">
                  ·{" "}
                  {t("interviewPrep.mock.suggestedTime").replace(
                    "{{minutes}}",
                    String(prepMinutes),
                  )}
                </span>
              </div>
            ) : null}

            {active?.hints && !showResult ? (
              <div className="rounded-md border border-border bg-muted/40 p-3">
                <QuestionHintsBlock hints={active.hints} />
              </div>
            ) : null}

            {showResult && lastEvaluation ? (
              <MockFeedbackBody evaluation={lastEvaluation} />
            ) : (
              <>
                {lastScore != null ? (
                  <p className="text-caption text-foreground">
                    {t("interviewPrep.mock.lastScore").replace(
                      "{{score}}",
                      String(lastScore.score),
                    )}
                  </p>
                ) : null}

                {useStarMode ? (
                  <div className="space-y-3">
                    {(["situation", "task", "action", "result"] as const).map(
                      (field) => (
                        <div key={field} className="space-y-1">
                          <Label className="mb-[0.3rem] font-medium text-muted-foreground">
                            {t(`interviewPrep.starStories.${field}`)}
                          </Label>
                          <Textarea
                            rows={2}
                            value={starFields[field]}
                            onChange={(e) =>
                              setStarFields((prev) => ({
                                ...prev,
                                [field]: e.target.value,
                              }))
                            }
                          />
                        </div>
                      ),
                    )}
                    <button
                      type="button"
                      className="text-caption text-muted-foreground underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      onClick={() => setUseStarMode(false)}
                    >
                      {t("interviewPrep.mock.switchFreeform")}
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Textarea
                      rows={6}
                      value={answer}
                      onChange={(e) => setAnswer(e.target.value)}
                      placeholder={t("interviewPrep.mock.placeholder")}
                    />
                    {isBehavioralCategory(active?.category) ? (
                      <button
                        type="button"
                        className="text-caption text-foreground underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        onClick={() => setUseStarMode(true)}
                      >
                        {t("interviewPrep.mock.switchStar")}
                      </button>
                    ) : null}
                  </div>
                )}
              </>
            )}
          </div>
          <DrawerFooter>
            {showResult && lastEvaluation ? (
              sessionQueue.length > 0 ? (
                <Button type="button" onClick={advanceSession}>
                  {t("interviewPrep.mock.nextQuestion")}
                </Button>
              ) : (
                <Button type="button" onClick={closeMockModal}>
                  {t("interviewPrep.mock.done")}
                </Button>
              )
            ) : (
              <Button
                type="button"
                loading={mockLoading}
                onClick={handleSubmit}
              >
                {t("interviewPrep.mock.submit")}
              </Button>
            )}
          </DrawerFooter>
        </DrawerContent>
      </Drawer>

      <ProUpgradeModal
        open={upgradeReason != null}
        onOpenChange={(next) => {
          if (!next) setUpgradeReason(null);
        }}
        reason={upgradeReason ?? "mockDrills"}
      />
    </>
  );
}
