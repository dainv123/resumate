"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Upload } from "lucide-react";
import { cvApi } from "@/lib/cv";
import {
  interviewPrepApi,
  type CreateInterviewPrepPayload,
  isInterviewPrepPaywallError,
} from "@/lib/interview-prep";
import {
  markPrepOnboardingDone,
  shouldShowPrepWizard,
  consumeInterviewPrepPrefill,
} from "@/lib/interview-prep-onboarding";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/skeleton";
import InterviewPrepGate from "./InterviewPrepGate";
import InterviewPrepOnboardingWizard from "./InterviewPrepOnboardingWizard";
import PrepCreateDrawer from "./PrepCreateDrawer";
import PrepDeleteDialog from "./PrepDeleteDialog";
import PrepListEmpty from "./PrepListEmpty";
import PrepListToolbar from "./PrepListToolbar";
import PrepPlanCard from "./PrepPlanCard";
import ProUpgradeModal from "./ProUpgradeModal";

export default function PrepListPage() {
  const { t, language } = useLanguage();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [showPlanPaywall, setShowPlanPaywall] = useState(false);
  const [showWizard, setShowWizard] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const {
    data: cvs = [],
    isLoading: cvsLoading,
    isError: cvsError,
    refetch: refetchCvs,
  } = useQuery({
    queryKey: ["cvs"],
    queryFn: cvApi.getUserCvs,
  });

  const {
    data: plans = [],
    isLoading: plansLoading,
    isError: plansError,
    refetch: refetchPlans,
  } = useQuery({
    queryKey: ["interview-prep"],
    queryFn: interviewPrepApi.listPlans,
  });

  useEffect(() => {
    if (cvsLoading || plansLoading) return;
    setShowWizard(shouldShowPrepWizard(plans.length, cvs.length));
  }, [cvsLoading, plansLoading, plans.length, cvs.length]);

  const finishOnboarding = () => {
    markPrepOnboardingDone();
    setShowWizard(false);
  };

  const createMutation = useMutation({
    mutationFn: (payload: CreateInterviewPrepPayload) =>
      interviewPrepApi.createPlan(payload),
    onSuccess: (plan) => {
      consumeInterviewPrepPrefill();
      finishOnboarding();
      setCreateOpen(false);
      void queryClient.invalidateQueries({ queryKey: ["interview-prep"] });
      toast(t("interviewPrep.list.createSuccess"));
      router.push(`/dashboard/interview-prep/${plan.id}`);
    },
    onError: (error) => {
      if (isInterviewPrepPaywallError(error)) {
        setShowPlanPaywall(true);
        return;
      }
      toast(t("interviewPrep.list.createFailed"));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (planId: string) => interviewPrepApi.deletePlan(planId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["interview-prep"] });
      toast(t("interviewPrep.list.deleteSuccess"));
      setDeletingId(null);
    },
    onError: () => {
      toast(t("interviewPrep.list.deleteFailed"));
      setDeletingId(null);
    },
  });

  const handleCreate = (values: CreateInterviewPrepPayload) => {
    createMutation.mutate({ ...values, language });
  };

  const isLoading = cvsLoading || plansLoading;
  const isError = cvsError || plansError;
  const pageEmpty = !isLoading && !isError && plans.length === 0;

  return (
    <InterviewPrepGate>
      {showWizard ? (
        <InterviewPrepOnboardingWizard
          cvs={cvs}
          loading={createMutation.isPending}
          onSubmit={handleCreate}
          onSkip={finishOnboarding}
        />
      ) : null}

      <div
        className={`space-y-4 ${showWizard ? "pointer-events-none opacity-40" : ""}`}
      >
        {isError ? (
          <div className="flex items-center justify-between gap-3 rounded-md border border-destructive/40 bg-card px-4 py-3">
            <p className="text-body-sm text-foreground">
              {t("interviewPrep.list.error")}
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                if (cvsError) void refetchCvs();
                if (plansError) void refetchPlans();
              }}
            >
              {t("interviewPrep.list.retry")}
            </Button>
          </div>
        ) : null}

        <PrepListToolbar
          count={plans.length}
          onAdd={() => setCreateOpen(true)}
          disabled={isLoading || cvs.length === 0}
        />

        {!cvsLoading && cvs.length === 0 ? (
          <div className="flex flex-col gap-3 rounded-md border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-body-sm font-medium text-foreground">
                {t("interviewPrep.onboarding.needCvTitle")}
              </p>
              <p className="text-caption text-muted-foreground">
                {t("interviewPrep.onboarding.needCvDesc")}
              </p>
            </div>
            <Button asChild variant="primary" size="sm">
              <Link href="/dashboard/cv">
                <Upload aria-hidden />
                {t("interviewPrep.onboarding.uploadCv")}
              </Link>
            </Button>
          </div>
        ) : null}

        {isLoading ? (
          <div className="space-y-3" aria-busy="true">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-28 w-full rounded-md" />
            ))}
          </div>
        ) : pageEmpty ? (
          <PrepListEmpty
            onAdd={() => {
              if (cvs.length === 0) {
                router.push("/dashboard/cv");
                return;
              }
              setCreateOpen(true);
            }}
          />
        ) : (
          <ul className="space-y-3">
            {plans.map((plan) => (
              <li key={plan.id}>
                <PrepPlanCard
                  plan={plan}
                  onDelete={setDeletingId}
                  deleting={
                    deleteMutation.isPending && deletingId === plan.id
                  }
                />
              </li>
            ))}
          </ul>
        )}
      </div>

      <PrepCreateDrawer
        open={createOpen}
        onOpenChange={setCreateOpen}
        cvs={cvs}
        loading={createMutation.isPending}
        onSubmit={handleCreate}
      />

      <PrepDeleteDialog
        open={deletingId !== null}
        onOpenChange={(open) => {
          if (!open) setDeletingId(null);
        }}
        loading={deleteMutation.isPending}
        onConfirm={() => {
          if (deletingId) deleteMutation.mutate(deletingId);
        }}
      />

      <ProUpgradeModal
        open={showPlanPaywall}
        onOpenChange={setShowPlanPaywall}
        reason="plans"
      />
    </InterviewPrepGate>
  );
}
