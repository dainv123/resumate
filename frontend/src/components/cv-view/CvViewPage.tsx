"use client";

import { Suspense, lazy, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { TemplateConfig } from "@/types/cv.types";
import { cvApi } from "@/lib/cv";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/skeleton";
import CvViewDeleteDialog from "./CvViewDeleteDialog";
import CvViewJobDrawer from "./CvViewJobDrawer";
import CvViewPreview, { PreviewSkeleton } from "./CvViewPreview";
import CvViewRail, { CvViewRailSkeleton } from "./CvViewRail";
import CvViewRenameDialog from "./CvViewRenameDialog";
import CvViewToolbar from "./CvViewToolbar";
import { cvTypeBadge, hasParsedPreview } from "./cv-view-derive";
import AnalysisDrawer from "@/components/analysis/AnalysisDrawer";

const TemplateConfigModal = lazy(
  () => import("@/components/cv/TemplateConfigModal")
);
const CoverLetterModal = lazy(() => import("@/components/cv/CoverLetterModal"));

export default function CvViewPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { t, language } = useLanguage();
  const queryClient = useQueryClient();

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [renameOpen, setRenameOpen] = useState(false);
  const [templateOpen, setTemplateOpen] = useState(false);
  const [jobOpen, setJobOpen] = useState(false);
  const [matchingOpen, setMatchingOpen] = useState(false);
  const [coverOpen, setCoverOpen] = useState(false);
  const [exportFormat, setExportFormat] = useState<"pdf" | "word" | "ats">(
    "pdf"
  );
  const [exporting, setExporting] = useState(false);

  const {
    data: cv,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["cv", id],
    queryFn: () => cvApi.getCvWithRelatedData(id),
    enabled: !!id,
  });

  const deleteMutation = useMutation({
    mutationFn: cvApi.deleteCv,
    onSuccess: () => {
      toast(t("dashboard.deleteCvSuccess"));
      queryClient.invalidateQueries({ queryKey: ["cvs"] });
      router.push("/dashboard/cv");
    },
    onError: () => toast(t("cvView.toast.deleteFailed")),
  });

  const handleRename = async (name: string) => {
    if (!cv) return;
    try {
      await cvApi.updateCv(cv.id, { originalFileName: name });
      queryClient.invalidateQueries({ queryKey: ["cv", id] });
      queryClient.invalidateQueries({ queryKey: ["cvs"] });
      toast(t("cv.renameSuccess"));
    } catch {
      toast(t("cv.renameFailed"));
      throw new Error("rename failed");
    }
  };

  const handleExport = async (
    format: "pdf" | "word" | "ats",
    template = "professional",
    templateConfig?: TemplateConfig
  ) => {
    if (!cv) return;
    setExporting(true);
    try {
      let blob: Blob;
      let filename: string;
      switch (format) {
        case "pdf":
          blob = templateConfig
            ? await cvApi.exportToPDFWithConfig(cv.id, {
                template,
                ...templateConfig,
              })
            : await cvApi.exportToPDF(cv.id, template);
          filename = `${cv.originalFileName.replace(/\.[^/.]+$/, "")}.pdf`;
          break;
        case "word":
          blob = await cvApi.exportToWord(cv.id);
          filename = `${cv.originalFileName.replace(/\.[^/.]+$/, "")}.docx`;
          break;
        case "ats":
          blob = await cvApi.exportToATS(cv.id);
          filename = `${cv.originalFileName.replace(/\.[^/.]+$/, "")}_ats.txt`;
          break;
        default: {
          const _exhaustive: never = format;
          return _exhaustive;
        }
      }
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      toast(t("cvView.toast.exported"));
    } catch {
      toast(t("cvView.toast.exportFailed"));
    } finally {
      setExporting(false);
    }
  };

  if (isError || (!isLoading && !cv)) {
    return (
      <div className="mx-auto max-w-7xl space-y-4 px-4 py-6 sm:px-6 lg:px-8">
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border bg-card px-4 py-3 text-card-foreground"
        >
          <p className="text-body text-foreground">{t("cvView.error")}</p>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => refetch()}
            >
              {t("cvView.retry")}
            </Button>
            <Button asChild variant="ghost" size="sm">
              <Link href="/dashboard/cv">{t("cvView.backToCvs")}</Link>
            </Button>
          </div>
        </div>
        {error instanceof Error ? (
          <p className="text-body-sm text-muted-foreground">{error.message}</p>
        ) : null}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 pb-6 pt-2 sm:px-6 lg:px-8">
      <CvViewToolbar
        cvId={id}
        filename={cv?.originalFileName}
        typeBadge={cv ? cvTypeBadge(cv) : null}
        loading={isLoading}
        exporting={exporting}
        canExport={cv ? hasParsedPreview(cv) : false}
        onTailor={() => router.push(`/dashboard/job-tailor?cvId=${id}`)}
        onExport={(format) => handleExport(format)}
        onCustomPdf={() => {
          setExportFormat("pdf");
          setTemplateOpen(true);
        }}
        onRename={() => setRenameOpen(true)}
        onDelete={() => setDeleteOpen(true)}
      />

      {isLoading || !cv ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <PreviewSkeleton />
          </div>
          <div className="lg:col-span-1">
            <CvViewRailSkeleton />
          </div>
          <div className="sr-only" aria-live="polite">
            <Skeleton className="h-4 w-24" />
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="order-2 lg:order-1 lg:col-span-2">
            <CvViewPreview cv={cv} />
          </div>
          <div className="order-1 lg:order-2 lg:col-span-1">
            <CvViewRail
              cv={cv}
              language={language}
              exporting={exporting}
              onShowJobDescription={() => setJobOpen(true)}
              onShowMatchingAnalysis={() => setMatchingOpen(true)}
              onShowCoverLetter={() => setCoverOpen(true)}
              onCustomPdf={() => {
                setExportFormat("pdf");
                setTemplateOpen(true);
              }}
              onExport={(format) => handleExport(format)}
              onRename={() => setRenameOpen(true)}
              onDelete={() => setDeleteOpen(true)}
            />
          </div>
        </div>
      )}

      <CvViewDeleteDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        loading={deleteMutation.isPending}
        onConfirm={() => {
          if (cv) deleteMutation.mutate(cv.id);
        }}
      />

      {cv ? (
        <Suspense fallback={null}>
          <TemplateConfigModal
            isOpen={templateOpen}
            onClose={() => setTemplateOpen(false)}
            onExport={async (templateConfig) => {
              await handleExport(exportFormat, "professional", templateConfig);
            }}
            currentTemplate="professional"
            cvId={cv.id}
          />
          <CoverLetterModal
            isOpen={coverOpen}
            onClose={() => setCoverOpen(false)}
            coverLetter={cv.coverLetter}
            jobTitle={cv.jobDescription?.title || "No job title"}
            company={cv.jobDescription?.company || "No company"}
          />
        </Suspense>
      ) : null}

      {cv ? (
        <>
          <CvViewRenameDialog
            open={renameOpen}
            onOpenChange={setRenameOpen}
            currentName={cv.originalFileName || ""}
            onSave={handleRename}
          />
          <CvViewJobDrawer
            open={jobOpen}
            onOpenChange={setJobOpen}
            jobDescription={cv.jobDescription}
          />
          <AnalysisDrawer
            open={matchingOpen}
            onOpenChange={setMatchingOpen}
            analysis={cv.matchingAnalysis ?? null}
            jobTitle={cv.jobDescription?.title}
            company={cv.jobDescription?.company}
            primaryAction={
              cv.matchingAnalysis
                ? {
                    label: t("analysis.cta.tailor"),
                    href: `/dashboard/job-tailor?cvId=${cv.id}`,
                  }
                : undefined
            }
          />
        </>
      ) : null}
    </div>
  );
}
