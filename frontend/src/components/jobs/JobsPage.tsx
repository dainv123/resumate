"use client";

import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { useCvsPaginated } from "@/hooks/useCvs";
import { cvApi } from "@/lib/cv";
import { jobApplicationsApi } from "@/lib/job-applications";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/Button";
import JobsAddDrawer from "./JobsAddDrawer";
import JobsBulkBar from "./JobsBulkBar";
import JobsDetailDrawer, { type JobsDetailPayload } from "./JobsDetailDrawer";
import JobsEmpty from "./JobsEmpty";
import JobsJdDetailDrawer from "./JobsJdDetailDrawer";
import JobsJdTable from "./JobsJdTable";
import JobsTable from "./JobsTable";
import JobsToolbar from "./JobsToolbar";
import {
  applicationsByJobDescriptionId,
  buildJdListRows,
  buildJobTailorLink,
  emptyJobsFilter,
  filterJdListRows,
  filterJobsRows,
  JOBS_MODE_KEY,
  JOBS_VIEW_KEY,
  mergeJobsRows,
  parseJobsMode,
  parseJobsView,
  rowLink,
  type JdListRow,
  type JobsFilterState,
  type JobsMode,
  type JobsRow,
  type JobsViewId,
} from "./jobs-derive";

export default function JobsPage() {
  const { t } = useLanguage();
  const [mode, setMode] = useState<JobsMode>("jd");
  const [view, setView] = useState<JobsViewId>("all");
  const [filter, setFilter] = useState<JobsFilterState>(emptyJobsFilter);
  const [jdSearch, setJdSearch] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [addOpen, setAddOpen] = useState(false);
  const [detail, setDetail] = useState<JobsDetailPayload | null>(null);
  const [jdDetail, setJdDetail] = useState<JdListRow | null>(null);

  useEffect(() => {
    setMode(parseJobsMode(localStorage.getItem(JOBS_MODE_KEY)));
    setView(parseJobsView(localStorage.getItem(JOBS_VIEW_KEY)));
  }, []);

  const {
    data: cvsData,
    isLoading: cvsLoading,
    isError: cvsError,
    refetch: refetchCvs,
  } = useCvsPaginated({
    limit: 100,
    sortBy: "updatedAt",
    sortOrder: "DESC",
  });

  const {
    data: analyses = [],
    isLoading: analysesLoading,
    isError: analysesError,
    refetch: refetchAnalyses,
  } = useQuery({
    queryKey: ["job-tailor-analyses"],
    queryFn: () => cvApi.getUserAnalyses(),
  });

  const {
    data: coverLetters = [],
    isLoading: lettersLoading,
    isError: lettersError,
    refetch: refetchLetters,
  } = useQuery({
    queryKey: ["job-tailor-cover-letters"],
    queryFn: () => cvApi.getUserCoverLetters(),
  });

  const {
    data: jobDescriptions = [],
    isLoading: jdsLoading,
    isError: jdsError,
    refetch: refetchJds,
  } = useQuery({
    queryKey: ["job-descriptions"],
    queryFn: () => cvApi.listJobDescriptions(),
  });

  const {
    data: applications = [],
    isLoading: appsLoading,
    isError: appsError,
    isFetched: appsFetched,
    refetch: refetchApps,
  } = useQuery({
    queryKey: ["job-applications"],
    queryFn: () => jobApplicationsApi.list({ limit: 200 }),
  });

  const cvs = useMemo(() => cvsData?.data ?? [], [cvsData]);
  const applicationsByJd = useMemo(
    () => applicationsByJobDescriptionId(applications),
    [applications]
  );
  const isLoading =
    cvsLoading || analysesLoading || lettersLoading || jdsLoading;
  const isError = cvsError || analysesError || lettersError || jdsError;
  const showErrorBanner = isError || appsError;

  const activityRows = useMemo(
    () => mergeJobsRows(cvs, analyses, coverLetters),
    [cvs, analyses, coverLetters]
  );

  const visibleActivity = useMemo(
    () => filterJobsRows(activityRows, view, filter),
    [activityRows, view, filter]
  );

  const jdRows = useMemo(
    () => buildJdListRows(jobDescriptions, cvs, analyses, coverLetters),
    [jobDescriptions, cvs, analyses, coverLetters]
  );

  const visibleJds = useMemo(
    () => filterJdListRows(jdRows, jdSearch),
    [jdRows, jdSearch]
  );

  const handleModeChange = (next: JobsMode) => {
    setMode(next);
    localStorage.setItem(JOBS_MODE_KEY, next);
    setSelected(new Set());
  };

  const handleViewChange = (next: JobsViewId) => {
    setView(next);
    localStorage.setItem(JOBS_VIEW_KEY, next);
    setSelected(new Set());
  };

  const handleRetry = () => {
    if (cvsError) void refetchCvs();
    if (analysesError) void refetchAnalyses();
    if (lettersError) void refetchLetters();
    if (jdsError) void refetchJds();
    if (appsError) void refetchApps();
  };

  const toggle = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleAll = (ids: string[]) => {
    setSelected((prev) => {
      const allOn = ids.length > 0 && ids.every((id) => prev.has(id));
      return allOn ? new Set() : new Set(ids);
    });
  };

  const copyText = async (text: string, many: boolean) => {
    try {
      await navigator.clipboard.writeText(text);
      toast(many ? t("jobs.toast.linksCopied") : t("jobs.toast.linkCopied"));
    } catch {
      toast(t("jobs.toast.copyFailed"));
    }
  };

  const copyRowLink = (row: JobsRow) => {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    void copyText(`${origin}${rowLink(row)}`, false);
  };

  const copySelectedLinks = () => {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const links = visibleActivity
      .filter((r) => selected.has(r.id))
      .map((r) => `${origin}${buildJobTailorLink(r)}`);
    void copyText(links.join("\n"), links.length > 1);
  };

  const clearFilters = () => setFilter(emptyJobsFilter());

  const pageEmpty =
    !isLoading &&
    !isError &&
    (mode === "jd" ? jdRows.length === 0 : activityRows.length === 0);
  const filterEmpty =
    !isLoading &&
    !pageEmpty &&
    (mode === "jd"
      ? visibleJds.length === 0
      : visibleActivity.length === 0);

  return (
    <div className="relative space-y-4 pb-16">
      {showErrorBanner ? (
        <div className="flex items-center justify-between gap-3 rounded-md border border-destructive/40 bg-card px-4 py-3">
          <p className="text-body-sm text-foreground">{t("jobs.error")}</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleRetry}
          >
            {t("jobs.retry")}
          </Button>
        </div>
      ) : null}

      <JobsToolbar
        mode={mode}
        onModeChange={handleModeChange}
        count={mode === "jd" ? visibleJds.length : visibleActivity.length}
        view={view}
        onViewChange={handleViewChange}
        filter={filter}
        onFilterChange={setFilter}
        onFilterClear={clearFilters}
        jdSearch={jdSearch}
        onJdSearchChange={setJdSearch}
        onAdd={() => setAddOpen(true)}
        disabled={isLoading}
      />

      {pageEmpty ? (
        <JobsEmpty onAdd={() => setAddOpen(true)} />
      ) : filterEmpty ? (
        <div className="flex flex-col items-center gap-3 py-12 text-center">
          <p className="text-body text-foreground">
            {t("jobs.filterEmpty.title")}
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              if (mode === "jd") setJdSearch("");
              else clearFilters();
            }}
          >
            {t("jobs.filterEmpty.clear")}
          </Button>
        </div>
      ) : mode === "jd" ? (
        <JobsJdTable
          rows={visibleJds}
          applicationsByJd={applicationsByJd}
          loading={isLoading || appsLoading}
          onOpenDetail={setJdDetail}
        />
      ) : (
        <JobsTable
          rows={visibleActivity}
          loading={isLoading}
          selected={selected}
          onToggle={toggle}
          onToggleAll={toggleAll}
          onCopyLink={copyRowLink}
          onOpenDetail={setDetail}
        />
      )}

      {mode === "activity" ? (
        <JobsBulkBar
          count={selected.size}
          onCopyLinks={copySelectedLinks}
          onClear={() => setSelected(new Set())}
        />
      ) : null}

      <JobsAddDrawer open={addOpen} onOpenChange={setAddOpen} />
      <JobsDetailDrawer
        detail={detail}
        onOpenChange={(open) => {
          if (!open) setDetail(null);
        }}
      />
      <JobsJdDetailDrawer
        row={jdDetail}
        cvs={cvs}
        analyses={analyses}
        coverLetters={coverLetters}
        application={
          jdDetail ? applicationsByJd.get(jdDetail.id) ?? null : null
        }
        appsReady={appsFetched && !appsLoading}
        onOpenChange={(open) => {
          if (!open) setJdDetail(null);
        }}
        onOpenArtifact={(payload) => {
          setDetail(payload);
        }}
      />
    </div>
  );
}
