"use client";

import React, { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  interviewPrepApi,
  InterviewPrepPlanDetail,
  isInterviewPrepPaywallError,
  PlanStarStory,
  PrepDay,
} from "@/lib/interview-prep";
import {
  countQuestionProgress,
  countRoadmapProgress,
  findTodayPrepDay,
  parsePrepTab,
  type PrepTab,
} from "@/lib/interview-prep-utils";
import PrepTimeline from "@/components/interview-prep/PrepTimeline";
import ReadinessRing from "@/components/interview-prep/ReadinessRing";
import StarStoriesPanel from "@/components/interview-prep/StarStoriesPanel";
import QuestionBankPanel from "@/components/interview-prep/QuestionBankPanel";
import ProUpgradeModal from "@/components/interview-prep/ProUpgradeModal";
import InterviewPrepGate from "@/components/interview-prep/InterviewPrepGate";
import ProcessMapPanel from "@/components/interview-prep/ProcessMapPanel";
import CompanyResearchPanel from "@/components/interview-prep/CompanyResearchPanel";
import TodayFocusPanel from "@/components/interview-prep/TodayFocusPanel";
import PostInterviewSurveyModal from "@/components/interview-prep/PostInterviewSurveyModal";
import PrepPlanHero from "@/components/interview-prep/PrepPlanHero";
import PrepSectionNav from "@/components/interview-prep/PrepSectionNav";
import GapAnalysisPanel from "@/components/interview-prep/GapAnalysisPanel";
import ProjectDefensePanel from "@/components/interview-prep/ProjectDefensePanel";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft } from "lucide-react";

function buildQuestionLabels(roadmap: PrepDay[]): Record<string, string> {
  const labels: Record<string, string> = {};
  for (const day of roadmap) {
    for (const task of day.tasks) {
      if (task.refId && task.type === "question_practice") {
        labels[task.refId] = task.title.replace(/^Practice: /, "");
      }
    }
  }
  return labels;
}

function PrepDetailSkeleton() {
  return (
    <div className="space-y-4 pb-12" aria-busy="true">
      <Skeleton className="h-4 w-28" />
      <Card>
        <CardHeader className="p-6">
          <Skeleton className="h-24 w-full" />
        </CardHeader>
      </Card>
      <Skeleton className="h-9 w-72" />
      <div className="space-y-4">
        <Card>
          <CardHeader className="p-4">
            <Skeleton className="h-36 w-full" />
          </CardHeader>
        </Card>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader className="p-4">
              <Skeleton className="h-40 w-full" />
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="p-4">
              <Skeleton className="h-40 w-full" />
            </CardHeader>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function InterviewPrepDetailPage() {
  const { t, language } = useLanguage();
  const params = useParams();
  const planId = params.id as string;
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const tab = parsePrepTab(searchParams.get("tab"));
  const setTab = useCallback(
    (next: PrepTab) => {
      const nextParams = new URLSearchParams(searchParams.toString());
      if (next === "overview") nextParams.delete("tab");
      else nextParams.set("tab", next);
      const qs = nextParams.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams]
  );
  const [updatingTaskId, setUpdatingTaskId] = useState<string | null>(null);
  const [savingStoryIndex, setSavingStoryIndex] = useState<number | null>(null);
  const [showMockPaywall, setShowMockPaywall] = useState(false);
  const [showExportPaywall, setShowExportPaywall] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [togglingSectionId, setTogglingSectionId] = useState<string | null>(null);
  const [showSurvey, setShowSurvey] = useState(false);
  const [surveyDismissed, setSurveyDismissed] = useState(false);
  const [practiceQuestionId, setPracticeQuestionId] = useState<string | null>(null);
  const [sessionRequest, setSessionRequest] = useState(false);

  const {
    data: plan,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["interview-prep", planId],
    queryFn: () => interviewPrepApi.getPlan(planId),
    enabled: !!planId,
  });

  const invalidate = (updated: InterviewPrepPlanDetail) => {
    queryClient.setQueryData(["interview-prep", planId], updated);
    // exact: true — do not refetch this detail again (prefix match would).
    void queryClient.invalidateQueries({
      queryKey: ["interview-prep"],
      exact: true,
    });
  };

  const taskMutation = useMutation({
    mutationFn: ({
      dayIndex,
      taskId,
      done,
    }: {
      dayIndex: number;
      taskId: string;
      done: boolean;
    }) => interviewPrepApi.updateTask(planId, dayIndex, taskId, done),
    onMutate: ({ taskId }) => setUpdatingTaskId(taskId),
    onSettled: () => setUpdatingTaskId(null),
    onSuccess: invalidate,
  });

  const starMutation = useMutation({
    mutationFn: ({
      index,
      payload,
    }: {
      index: number;
      payload: Partial<PlanStarStory>;
    }) => interviewPrepApi.updateStarStory(planId, index, payload),
    onMutate: ({ index }) => setSavingStoryIndex(index),
    onSettled: () => setSavingStoryIndex(null),
    onSuccess: invalidate,
  });

  const regenerateMutation = useMutation({
    mutationFn: (index: number) =>
      interviewPrepApi.regenerateStarStory(planId, index),
    onMutate: (index) => setSavingStoryIndex(index),
    onSettled: () => setSavingStoryIndex(null),
    onSuccess: invalidate,
  });

  const mockMutation = useMutation({
    mutationFn: ({
      assignmentId,
      answer,
    }: {
      assignmentId: string;
      answer: string;
    }) =>
      interviewPrepApi.submitMockAnswer(planId, assignmentId, answer, language),
    onSuccess: (data) => {
      invalidate(data);
      return data.mockEvaluation;
    },
    onError: (error) => {
      if (isInterviewPrepPaywallError(error)) {
        setShowMockPaywall(true);
      }
    },
  });

  const companyResearchMutation = useMutation({
    mutationFn: ({
      sectionId,
      checked,
    }: {
      sectionId: string;
      checked: boolean;
    }) =>
      interviewPrepApi.updateCompanyResearchSection(planId, sectionId, checked),
    onMutate: ({ sectionId }) => setTogglingSectionId(sectionId),
    onSettled: () => setTogglingSectionId(null),
    onSuccess: invalidate,
  });

  const interviewPassed =
    plan &&
    !plan.postInterviewSurvey &&
    !surveyDismissed &&
    new Date(plan.interviewDate) < new Date(new Date().toDateString());

  React.useEffect(() => {
    if (interviewPassed) setShowSurvey(true);
  }, [interviewPassed]);

  const handleExportCheatSheet = async () => {
    if (!plan?.limits?.cheatSheetExportEnabled) {
      setShowExportPaywall(true);
      return;
    }
    setExporting(true);
    try {
      const blob = await interviewPrepApi.exportCheatSheetPdf(planId);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `interview-cheat-sheet-${planId}.pdf`;
      link.click();
      URL.revokeObjectURL(url);
    } catch {
      setShowExportPaywall(true);
    } finally {
      setExporting(false);
    }
  };

  const questionLabels = useMemo(
    () => buildQuestionLabels(plan?.roadmap ?? []),
    [plan?.roadmap],
  );

  const assignmentsWithLabels = useMemo(
    () =>
      (plan?.questionAssignments ?? []).map((a) => ({
        ...a,
        label: questionLabels[a.questionId] ?? a.questionId,
      })),
    [plan?.questionAssignments, questionLabels],
  );

  const daysUntilInterview = useMemo(() => {
    const todayDay = findTodayPrepDay(plan?.roadmap ?? []);
    return todayDay?.daysUntilInterview ?? 0;
  }, [plan?.roadmap]);

  const roadmapProgress = useMemo(
    () => countRoadmapProgress(plan?.roadmap ?? []),
    [plan?.roadmap],
  );

  const questionProgress = useMemo(
    () => countQuestionProgress(plan?.questionAssignments ?? []),
    [plan?.questionAssignments],
  );

  const startSession = () => {
    setSessionRequest(true);
    setTab("practice");
  };

  if (isLoading) {
    return (
      <InterviewPrepGate>
        <PrepDetailSkeleton />
      </InterviewPrepGate>
    );
  }

  if (isError || !plan) {
    return (
      <InterviewPrepGate>
        <Card>
          <CardContent className="flex items-center justify-between gap-3 p-4">
            <p className="text-sm">{t("interviewPrep.detail.error")}</p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void refetch()}
            >
              {t("interviewPrep.detail.retry")}
            </Button>
          </CardContent>
        </Card>
      </InterviewPrepGate>
    );
  }

  return (
    <InterviewPrepGate>
      <div className="space-y-4 pb-12">
        <Button asChild variant="ghost" size="sm" className="-ml-2 w-fit">
          <Link href="/dashboard/interview-prep">
            <ArrowLeft />
            {t("interviewPrep.detail.back")}
          </Link>
        </Button>

        <PrepPlanHero
          jobDescription={plan.jobDescription}
          cvName={plan.cvName}
          cvId={plan.cvId}
          interviewDate={plan.interviewDate}
          readinessScore={plan.readinessScore ?? 0}
          isReady={plan.isReady}
          roadmapPercent={roadmapProgress.percent}
          questionsPracticed={questionProgress.practiced}
          questionsTotal={questionProgress.total}
          onStartSession={startSession}
          onExport={handleExportCheatSheet}
          exporting={exporting}
        />

        <PrepSectionNav tab={tab} onTabChange={setTab} />

        <div className="pt-2">
          {tab === "overview" ? (
            <div
              id="prep-panel-overview"
              role="tabpanel"
              aria-labelledby="prep-tab-overview"
              className="space-y-4"
            >
              <TodayFocusPanel
                roadmap={plan.roadmap}
                assignments={assignmentsWithLabels}
                daysUntilInterview={daysUntilInterview}
                onPracticeQuestion={(id) => {
                  setPracticeQuestionId(id);
                  setTab("practice");
                }}
                onStartSession={startSession}
              />

              <ReadinessRing
                score={plan.readinessScore ?? 0}
                breakdown={plan.readinessBreakdown}
                isReady={plan.isReady}
                nextActions={plan.nextActions}
                readinessGate={plan.readinessGate}
              />

              <GapAnalysisPanel
                gaps={plan.gaps}
                compatibility={plan.compatibility}
              />

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <ProcessMapPanel processMap={plan.processMap} />
                <CompanyResearchPanel
                  jobDescription={plan.jobDescription}
                  companyResearch={plan.companyResearch}
                  togglingSectionId={togglingSectionId}
                  onToggleSection={(sectionId, checked) =>
                    companyResearchMutation.mutate({ sectionId, checked })
                  }
                />
              </div>
            </div>
          ) : null}

          {tab === "practice" ? (
            <div
              id="prep-panel-practice"
              role="tabpanel"
              aria-labelledby="prep-tab-practice"
            >
              <QuestionBankPanel
                assignments={assignmentsWithLabels}
                limits={plan.limits}
                mockLoading={mockMutation.isPending}
                initialActiveId={practiceQuestionId}
                onInitialActiveHandled={() => setPracticeQuestionId(null)}
                sessionRequest={sessionRequest}
                onSessionRequestHandled={() => setSessionRequest(false)}
                onMockSubmit={async (assignmentId, answer) => {
                  const result = await mockMutation.mutateAsync({
                    assignmentId,
                    answer,
                  });
                  return result.mockEvaluation;
                }}
              />
            </div>
          ) : null}

          {tab === "prepare" ? (
            <div
              id="prep-panel-prepare"
              role="tabpanel"
              aria-labelledby="prep-tab-prepare"
              className="grid grid-cols-1 gap-4 lg:grid-cols-2"
            >
              <Card className="min-w-0 p-5 shadow-none">
                <StarStoriesPanel
                  stories={plan.starStories}
                  savingIndex={savingStoryIndex}
                  onSave={async (index, payload) => {
                    await starMutation.mutateAsync({ index, payload });
                  }}
                  onRegenerate={async (index) => {
                    await regenerateMutation.mutateAsync(index);
                  }}
                />
              </Card>
              <Card className="min-w-0 p-5 shadow-none">
                <ProjectDefensePanel
                  defenses={plan.projectDefenses ?? []}
                />
              </Card>
            </div>
          ) : null}

          {tab === "roadmap" ? (
            <div
              id="prep-panel-roadmap"
              role="tabpanel"
              aria-labelledby="prep-tab-roadmap"
            >
              <PrepTimeline
                roadmap={plan.roadmap}
                updatingTaskId={updatingTaskId}
                onToggleTask={(dayIndex, taskId, done) =>
                  taskMutation.mutate({ dayIndex, taskId, done })
                }
              />
            </div>
          ) : null}
        </div>
      </div>

      <ProUpgradeModal
        open={showMockPaywall}
        onOpenChange={setShowMockPaywall}
        reason="mockDrills"
      />
      <ProUpgradeModal
        open={showExportPaywall}
        onOpenChange={setShowExportPaywall}
        reason="export"
      />
      <PostInterviewSurveyModal
        planId={planId}
        isOpen={showSurvey}
        onClose={() => {
          setShowSurvey(false);
          setSurveyDismissed(true);
        }}
        onSubmitted={() =>
          queryClient.invalidateQueries({ queryKey: ["interview-prep", planId] })
        }
      />
    </InterviewPrepGate>
  );
}
