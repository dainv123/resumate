"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { FileText } from "lucide-react";
import { toast } from "sonner";
import type { CompatibilityAnalysis, CV, JobDescription } from "@/lib/cv";
import { cvApi } from "@/lib/cv";
import { useCvsPaginated } from "@/hooks/useCvs";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/Button";
import QuickLogDialog from "./QuickLogDialog";
import WorkspaceAnalysisDrawer from "./WorkspaceAnalysisDrawer";
import WorkspaceCoverLetterDrawer from "./WorkspaceCoverLetterDrawer";
import WorkspaceCvPanel from "./WorkspaceCvPanel";
import WorkspaceHeader from "./WorkspaceHeader";
import WorkspaceOverview from "./WorkspaceOverview";
import WorkspaceProcessingCorner, {
  type ProcessingKind,
} from "./WorkspaceProcessingCorner";
import WorkspaceRail from "./WorkspaceRail";
import WorkspaceRailSheet from "./WorkspaceRailSheet";
import WorkspaceResults from "./WorkspaceResults";
import WorkspaceTabs from "./WorkspaceTabs";
import {
  currentWorkflowStep,
  deriveNextAction,
  filterCvs,
  formatTrackedJdSubtitle,
  hasJobDescription,
  readSessionNote,
  workflowCompletion,
  writeSessionNote,
  type NextActionKind,
  type WorkspaceTab,
} from "./workspace-derive";

export default function WorkspacePage() {
  const { t, language } = useLanguage();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();

  const appliedCvIdFromUrl = useRef<string | null>(null);
  const appliedJdIdFromUrl = useRef<string | null>(null);

  const [tab, setTab] = useState<WorkspaceTab>("overview");
  const [selectedCv, setSelectedCv] = useState<CV | null>(null);
  const [jobDescription, setJobDescription] = useState("");
  const [tailoredCv, setTailoredCv] = useState<CV | null>(null);
  const [compatibilityAnalysis, setCompatibilityAnalysis] =
    useState<CompatibilityAnalysis | null>(null);
  const [coverLetter, setCoverLetter] = useState("");
  const [search, setSearch] = useState("");
  const [tailoredOnly, setTailoredOnly] = useState(false);
  const [autoSelected, setAutoSelected] = useState(false);
  const [trackedJd, setTrackedJd] = useState<JobDescription | null>(null);
  const [sessionNote, setSessionNote] = useState("");
  const [railOpen, setRailOpen] = useState(false);
  const [quickLogOpen, setQuickLogOpen] = useState(false);
  const [processingOpen, setProcessingOpen] = useState(false);
  const [processingKind, setProcessingKind] =
    useState<ProcessingKind>("tailor");
  const [analysisOpen, setAnalysisOpen] = useState(false);
  const [coverOpen, setCoverOpen] = useState(false);

  const {
    data: cvsData,
    isLoading,
    isError,
    refetch,
  } = useCvsPaginated({
    limit: 100,
    sortBy: "updatedAt",
    sortOrder: "DESC",
  });
  const cvs = useMemo(() => cvsData?.data ?? [], [cvsData]);
  const visibleCvs = useMemo(
    () => filterCvs(cvs, search, tailoredOnly),
    [cvs, search, tailoredOnly]
  );

  const { data: jobDescriptions = [] } = useQuery({
    queryKey: ["job-descriptions"],
    queryFn: () => cvApi.listJobDescriptions(),
  });

  const syncQuery = useCallback(
    (patch: { cvId?: string | null; jobDescriptionId?: string | null }) => {
      const params = new URLSearchParams(searchParams.toString());
      if (patch.cvId === null) params.delete("cvId");
      else if (patch.cvId) params.set("cvId", patch.cvId);
      if (patch.jobDescriptionId === null) params.delete("jobDescriptionId");
      else if (patch.jobDescriptionId)
        params.set("jobDescriptionId", patch.jobDescriptionId);
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  const selectCv = useCallback(
    (cv: CV, opts?: { fromLink?: boolean }) => {
      setSelectedCv(cv);
      appliedCvIdFromUrl.current = cv.id;
      syncQuery({ cvId: cv.id });
      if (opts?.fromLink) {
        setAutoSelected(true);
        window.setTimeout(() => setAutoSelected(false), 3000);
      }
    },
    [syncQuery]
  );

  const cvIdFromUrl = searchParams.get("cvId");
  useEffect(() => {
    if (!cvIdFromUrl || cvs.length === 0) return;
    if (appliedCvIdFromUrl.current === cvIdFromUrl) return;
    const match = cvs.find((cv) => cv.id === cvIdFromUrl);
    if (!match) return;
    selectCv(match, { fromLink: true });
  }, [cvIdFromUrl, cvs, selectCv]);

  const jobDescriptionIdFromUrl = searchParams.get("jobDescriptionId");
  useEffect(() => {
    if (!jobDescriptionIdFromUrl) return;
    if (appliedJdIdFromUrl.current === jobDescriptionIdFromUrl) return;
    appliedJdIdFromUrl.current = jobDescriptionIdFromUrl;
    void (async () => {
      try {
        const jd = await cvApi.getJobDescription(jobDescriptionIdFromUrl);
        setTrackedJd(jd);
        setJobDescription(jd.description);
        syncQuery({ jobDescriptionId: jd.id });
      } catch {
        toast(t("jobTailor.history.jdFromLinkFailed"));
      }
    })();
  }, [jobDescriptionIdFromUrl, syncQuery, t]);

  useEffect(() => {
    if (!selectedCv || !hasJobDescription(jobDescription)) {
      setSessionNote("");
      return;
    }
    setSessionNote(readSessionNote(selectedCv.id, jobDescription));
  }, [selectedCv, jobDescription]);

  const workflowState = useMemo(
    () => ({
      hasCvs: cvs.length > 0,
      selectedCv,
      jobDescription,
      compatibilityAnalysis,
      tailoredCv,
      coverLetter,
    }),
    [
      cvs.length,
      selectedCv,
      jobDescription,
      compatibilityAnalysis,
      tailoredCv,
      coverLetter,
    ]
  );
  const completion = workflowCompletion(workflowState);
  const currentStep = currentWorkflowStep(workflowState);
  const nextKind = deriveNextAction(workflowState);
  const canRun = Boolean(selectedCv && hasJobDescription(jobDescription));
  const subtitle = formatTrackedJdSubtitle(trackedJd);

  const selectExistingJd = useCallback(
    (jd: JobDescription) => {
      setTrackedJd(jd);
      setJobDescription(jd.description);
      appliedJdIdFromUrl.current = jd.id;
      syncQuery({ jobDescriptionId: jd.id });
    },
    [syncQuery]
  );

  const createJdMutation = useMutation({
    mutationFn: (data: {
      title: string;
      description: string;
      company?: string;
    }) => cvApi.createJobDescription(data),
    onSuccess: (jd) => {
      void queryClient.invalidateQueries({ queryKey: ["job-descriptions"] });
      selectExistingJd(jd);
      toast(t("jobs.toast.jdCreated"));
    },
    onError: () => toast(t("jobs.toast.jdCreateFailed")),
  });

  type RunPayload = {
    cvId: string;
    jobDescriptionId?: string;
    jobDescription?: string;
    jobTitle?: string;
    company?: string;
    forceNew?: boolean;
  };

  const runBody = (extra?: {
    forceNew?: boolean;
    jobTitle?: string;
    company?: string;
  }): Omit<RunPayload, "cvId"> => {
    if (trackedJd?.id) {
      return {
        jobDescriptionId: trackedJd.id,
        jobTitle: extra?.jobTitle,
        company: extra?.company,
        forceNew: extra?.forceNew,
      };
    }
    return {
      jobDescription: jobDescription.trim(),
      jobTitle: extra?.jobTitle,
      company: extra?.company,
      forceNew: extra?.forceNew,
    };
  };

  const tailorMutation = useMutation({
    mutationFn: (payload: RunPayload) =>
      cvApi.tailorCv(payload.cvId, {
        jobDescription: payload.jobDescription,
        jobDescriptionId: payload.jobDescriptionId,
        jobTitle: payload.jobTitle,
        company: payload.company,
        language,
      }),
    onSuccess: (data) => {
      setTailoredCv(data);
      setTab("results");
      void queryClient.invalidateQueries({ queryKey: ["cvs"] });
      void queryClient.invalidateQueries({ queryKey: ["job-descriptions"] });
      void queryClient.invalidateQueries({ queryKey: ["job-tailor-analyses"] });
      void queryClient.invalidateQueries({
        queryKey: ["job-tailor-cover-letters"],
      });
      toast(t("jobTailor.success"));
    },
    onError: () => toast(t("jobTailor.failedToTailor")),
    onSettled: () => setProcessingOpen(false),
  });

  const analyzeMutation = useMutation({
    mutationFn: (payload: RunPayload) =>
      cvApi.analyzeCompatibility(payload.cvId, {
        jobDescription: payload.jobDescription,
        jobDescriptionId: payload.jobDescriptionId,
        jobTitle: payload.jobTitle,
        company: payload.company,
        forceNew: payload.forceNew,
        language,
      }),
    onSuccess: (data) => {
      setCompatibilityAnalysis(data);
      setAnalysisOpen(true);
      void queryClient.invalidateQueries({ queryKey: ["job-tailor-analyses"] });
      toast(
        data.reused
          ? t("jobTailor.analysisReused")
          : t("jobTailor.analysisGenerated")
      );
    },
    onError: () => toast(t("jobTailor.failedToAnalyze")),
    onSettled: () => setProcessingOpen(false),
  });

  const coverLetterMutation = useMutation({
    mutationFn: (payload: RunPayload) =>
      cvApi.generateCoverLetter(payload.cvId, {
        jobDescription: payload.jobDescription,
        jobDescriptionId: payload.jobDescriptionId,
        jobTitle: payload.jobTitle,
        company: payload.company,
        forceNew: payload.forceNew,
        language,
      }),
    onSuccess: (data) => {
      setCoverLetter(data.coverLetter);
      setCoverOpen(true);
      void queryClient.invalidateQueries({
        queryKey: ["job-tailor-cover-letters"],
      });
      toast(
        data.reused
          ? t("jobTailor.coverLetterReused")
          : t("jobTailor.coverLetterGenerated")
      );
    },
    onError: () => toast(t("jobTailor.failedToGenerateCoverLetter")),
    onSettled: () => setProcessingOpen(false),
  });

  const busy =
    tailorMutation.isPending ||
    analyzeMutation.isPending ||
    coverLetterMutation.isPending;

  const requireSession = () => {
    if (!selectedCv || !hasJobDescription(jobDescription)) {
      toast(t("jobTailor.selectCVAndJD"));
      return false;
    }
    return true;
  };

  const runTailor = () => {
    if (!requireSession() || !selectedCv) return;
    tailorMutation.reset();
    setProcessingKind("tailor");
    setProcessingOpen(true);
    tailorMutation.mutate({ cvId: selectedCv.id, ...runBody() });
  };

  const runAnalyze = (opts?: {
    forceNew?: boolean;
    jobTitle?: string;
    company?: string;
  }) => {
    if (!requireSession() || !selectedCv) return;
    analyzeMutation.reset();
    setProcessingKind("analyze");
    setProcessingOpen(true);
    analyzeMutation.mutate({ cvId: selectedCv.id, ...runBody(opts) });
  };

  const runCoverLetter = (opts?: {
    forceNew?: boolean;
    jobTitle?: string;
    company?: string;
  }) => {
    if (!requireSession() || !selectedCv) return;
    coverLetterMutation.reset();
    setProcessingKind("cover-letter");
    setProcessingOpen(true);
    coverLetterMutation.mutate({ cvId: selectedCv.id, ...runBody(opts) });
  };

  const handleRailAction = (kind: NextActionKind) => {
    switch (kind) {
      case "uploadCv":
        router.push("/dashboard/cv");
        break;
      case "selectCv":
        setTab("cv");
        setRailOpen(false);
        break;
      case "pasteJd":
        setTab("overview");
        setRailOpen(false);
        break;
      case "tailor":
        runTailor();
        break;
      case "analyze":
        runAnalyze();
        break;
      case "coverLetter":
        runCoverLetter();
        break;
      case "done":
        setTab("results");
        setRailOpen(false);
        break;
      default: {
        const _exhaustive: never = kind;
        return _exhaustive;
      }
    }
  };

  const pageEmpty = !isLoading && !isError && cvs.length === 0;

  const rail = (
    <WorkspaceRail
      kind={nextKind}
      onAction={handleRailAction}
      onQuickLog={() => setQuickLogOpen(true)}
      busy={busy}
    />
  );

  return (
    <div className="space-y-4">
      {isError ? (
        <div className="flex items-center justify-between gap-3 rounded-md border border-destructive/40 bg-card px-4 py-3">
          <p className="text-body-sm text-foreground">{t("workspace.error")}</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void refetch()}
          >
            {t("workspace.retry")}
          </Button>
        </div>
      ) : null}

      <WorkspaceHeader
        subtitle={subtitle}
        completion={completion}
        currentStep={currentStep}
        onOpenRail={() => setRailOpen(true)}
      />

      {pageEmpty ? (
        <div className="flex flex-col items-center gap-4 py-16 text-center">
          <FileText className="h-12 w-12 text-muted-foreground" aria-hidden />
          <div className="space-y-1">
            <h2 className="text-h2 text-foreground">{t("workspace.empty.title")}</h2>
            <p className="text-body-sm text-muted-foreground">
              {t("workspace.empty.body")}
            </p>
          </div>
          <Button asChild variant="primary">
            <Link href="/dashboard/cv">{t("workspace.empty.cta")}</Link>
          </Button>
        </div>
      ) : (
        <>
          <WorkspaceTabs tab={tab} onTabChange={setTab} />
          <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(240px,1fr)]">
            <div className="min-w-0">
              {tab === "overview" ? (
                <WorkspaceOverview
                  jobDescriptions={jobDescriptions}
                  selectedJdId={trackedJd?.id ?? null}
                  onSelectExistingJd={selectExistingJd}
                  onCreateJd={(data) => createJdMutation.mutate(data)}
                  creatingJd={createJdMutation.isPending}
                  jobDescription={jobDescription}
                  canRun={canRun}
                  running={busy}
                  onAnalyze={runAnalyze}
                  onTailor={runTailor}
                  onCoverLetter={runCoverLetter}
                  autoSelected={autoSelected}
                  selectedCvLabel={selectedCv?.originalFileName}
                />
              ) : null}
              {tab === "cv" ? (
                <WorkspaceCvPanel
                  cvs={visibleCvs}
                  loading={isLoading}
                  search={search}
                  onSearchChange={setSearch}
                  tailoredOnly={tailoredOnly}
                  onTailoredOnlyChange={setTailoredOnly}
                  selectedCvId={selectedCv?.id}
                  onSelect={(cv) => {
                    selectCv(cv);
                    setTab("overview");
                  }}
                />
              ) : null}
              {tab === "results" ? (
                <WorkspaceResults
                  selectedCv={selectedCv}
                  jobDescription={jobDescription}
                  trackedJd={trackedJd}
                  tailoredCv={tailoredCv}
                  analysis={compatibilityAnalysis}
                  coverLetter={coverLetter}
                  sessionNote={sessionNote}
                  onOpenAnalysis={() => setAnalysisOpen(true)}
                  onOpenCoverLetter={() => setCoverOpen(true)}
                />
              ) : null}
            </div>
            <div className="hidden lg:block">{rail}</div>
          </div>
        </>
      )}

      <WorkspaceRailSheet open={railOpen} onOpenChange={setRailOpen}>
        {rail}
      </WorkspaceRailSheet>

      <QuickLogDialog
        open={quickLogOpen}
        onOpenChange={setQuickLogOpen}
        initialNote={sessionNote}
        canSave={Boolean(selectedCv && hasJobDescription(jobDescription))}
        onSave={(note) => {
          if (!selectedCv) return;
          writeSessionNote(selectedCv.id, jobDescription, note);
          setSessionNote(note.trim());
        }}
      />

      <WorkspaceProcessingCorner
        open={processingOpen && busy}
        kind={processingKind}
        onDismiss={() => setProcessingOpen(false)}
      />
      <WorkspaceAnalysisDrawer
        open={analysisOpen}
        onOpenChange={setAnalysisOpen}
        analysis={compatibilityAnalysis}
        jobTitle={trackedJd?.title}
        company={trackedJd?.company}
        primaryAction={
          compatibilityAnalysis && !tailoredCv
            ? {
                label: t("analysis.cta.tailorCv"),
                onClick: runTailor,
              }
            : undefined
        }
      />
      <WorkspaceCoverLetterDrawer
        open={coverOpen}
        onOpenChange={setCoverOpen}
        coverLetter={coverLetter}
      />
    </div>
  );
}
