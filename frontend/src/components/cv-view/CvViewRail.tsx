"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Copy,
  Download,
  Eye,
  FileText,
  Pencil,
  Settings,
  Share2,
  Trash2,
} from "lucide-react";
import type { CV } from "@/lib/cv";
import { cvApi } from "@/lib/cv";
import { useLanguage } from "@/contexts/LanguageContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/Button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { TruncatedTooltip } from "@/components/ui/truncated-tooltip";
import {
  formatCvDate,
  hasCoverLetterAction,
  hasJobDescriptionAction,
  hasMatchingAnalysisAction,
  hasParsedPreview,
  hasRelationships,
  tailoredCount,
} from "./cv-view-derive";

type CvViewRailProps = {
  cv: CV;
  language: string;
  exporting?: boolean;
  onShowJobDescription: () => void;
  onShowMatchingAnalysis: () => void;
  onShowCoverLetter: () => void;
  onCustomPdf: () => void;
  onExport: (format: "pdf" | "word" | "ats") => void;
  onRename: () => void;
  onDelete: () => void;
};

export function CvViewRailSkeleton() {
  return (
    <div className="space-y-4" aria-hidden>
      {[1, 2, 3].map((i) => (
        <Card key={i}>
          <CardHeader className="p-4 pb-2">
            <Skeleton className="h-4 w-24" />
          </CardHeader>
          <CardContent className="space-y-2 p-4 pt-2">
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-9 w-full" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default function CvViewRail({
  cv,
  language,
  exporting,
  onShowJobDescription,
  onShowMatchingAnalysis,
  onShowCoverLetter,
  onCustomPdf,
  onExport,
  onRename,
  onDelete,
}: CvViewRailProps) {
  const { t } = useLanguage();
  const router = useRouter();
  const queryClient = useQueryClient();
  const canExport = hasParsedPreview(cv);
  const count = tailoredCount(cv);

  const duplicateMutation = useMutation({
    mutationFn: cvApi.duplicateCv,
    onSuccess: () => {
      toast(t("dashboard.duplicateCvSuccess"));
      queryClient.invalidateQueries({ queryKey: ["cvs"] });
    },
    onError: () => toast(t("cvView.toast.duplicateFailed")),
  });

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="p-4 pb-2">
          <CardTitle className="text-body-sm font-semibold">
            {t("cvView.rail.actions")}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 p-4 pt-2">
          <Button asChild variant="primary" className="w-full">
            <Link
              href={`/dashboard/cv/${cv.id}/edit`}
              className="no-underline"
            >
              <Pencil className="h-4 w-4" aria-hidden />
              {t("cvView.edit")}
            </Link>
          </Button>
          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={() => router.push(`/dashboard/job-tailor?cvId=${cv.id}`)}
          >
            <Share2 className="h-4 w-4" aria-hidden />
            {t("cvView.tailor")}
          </Button>
          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={onRename}
          >
            <Pencil className="h-4 w-4" aria-hidden />
            {t("cvView.rename")}
          </Button>

          {hasJobDescriptionAction(cv) ? (
            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={onShowJobDescription}
            >
              <FileText className="h-4 w-4" aria-hidden />
              {t("cvView.viewJobDescription")}
            </Button>
          ) : null}
          {hasMatchingAnalysisAction(cv) ? (
            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={onShowMatchingAnalysis}
            >
              <Share2 className="h-4 w-4" aria-hidden />
              {t("cvView.matchingAnalysis")}
            </Button>
          ) : null}
          {hasCoverLetterAction(cv) ? (
            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={onShowCoverLetter}
            >
              <FileText className="h-4 w-4" aria-hidden />
              {t("cvView.coverLetter")}
            </Button>
          ) : null}

          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={() => duplicateMutation.mutate(cv.id)}
            loading={duplicateMutation.isPending}
          >
            <Copy className="h-4 w-4" aria-hidden />
            {t("cvView.duplicate")}
          </Button>

          {canExport ? (
            <>
              <Separator className="my-2" />
              <p className="text-caption text-muted-foreground">
                {t("cvView.rail.export")}
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-full"
                disabled={exporting}
                onClick={onCustomPdf}
              >
                <Settings className="h-4 w-4" aria-hidden />
                {t("cvView.exportCustomPdf")}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-full"
                disabled={exporting}
                onClick={() => onExport("pdf")}
              >
                <Download className="h-4 w-4" aria-hidden />
                {t("cvView.exportPdf")}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-full"
                disabled={exporting}
                onClick={() => onExport("word")}
              >
                <Download className="h-4 w-4" aria-hidden />
                {t("cvView.exportWord")}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-full"
                disabled={exporting}
                onClick={() => onExport("ats")}
              >
                <Download className="h-4 w-4" aria-hidden />
                {t("cvView.exportAts")}
              </Button>
            </>
          ) : null}

          <Separator className="my-2" />
          <Button
            type="button"
            variant="destructive"
            size="sm"
            className="w-full"
            onClick={onDelete}
          >
            <Trash2 className="h-4 w-4" aria-hidden />
            {t("cvView.delete.confirm")}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="p-4 pb-2">
          <CardTitle className="text-body-sm font-semibold">
            {t("cvView.rail.relationships")}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 p-4 pt-2">
          {hasRelationships(cv) ? (
            <>
              {cv.originalCvId ? (
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <Badge variant="secondary">
                      {t("cvView.relationships.original")}
                    </Badge>
                    <p className="mt-1 text-body-sm text-muted-foreground">
                      {t("cvView.relationships.originalHint")}
                    </p>
                  </div>
                  <Button asChild variant="outline" size="icon" className="h-8 w-8">
                    <Link href={`/dashboard/cv/${cv.originalCvId}`}>
                      <Eye className="h-4 w-4" />
                      <span className="sr-only">
                        {t("cvView.relationships.open")}
                      </span>
                    </Link>
                  </Button>
                </div>
              ) : null}
              {count > 0 ? (
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">
                      {t("cvView.relationships.tailored")}
                    </Badge>
                    <span className="text-caption text-muted-foreground">
                      {count}
                    </span>
                  </div>
                  <ul className="max-h-48 space-y-2 overflow-y-auto">
                    {(cv.tailoredCvs ?? cv.tailoredVersions ?? []).map(
                      (child) => (
                        <li key={child.id}>
                          <Button
                            asChild
                            variant="outline"
                            size="sm"
                            className="h-auto w-full justify-start py-2"
                          >
                            <Link href={`/dashboard/cv/${child.id}`}>
                              <TruncatedTooltip
                                text={child.originalFileName || child.id}
                                className="w-full text-left"
                              />
                            </Link>
                          </Button>
                        </li>
                      )
                    )}
                  </ul>
                </div>
              ) : null}
            </>
          ) : (
            <p className="text-body-sm text-muted-foreground">
              {t("cvView.relationships.empty")}
            </p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="p-4 pb-2">
          <CardTitle className="text-body-sm font-semibold">
            {t("cvView.rail.details")}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 p-4 pt-2 text-body-sm">
          <div className="flex justify-between gap-2">
            <span className="text-muted-foreground">{t("cvView.meta.created")}</span>
            <span className="text-foreground">
              {formatCvDate(cv.createdAt, language)}
            </span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-muted-foreground">{t("cvView.meta.updated")}</span>
            <span className="text-foreground">
              {formatCvDate(cv.updatedAt, language)}
            </span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-muted-foreground">{t("cvView.meta.version")}</span>
            <span className="text-foreground">{cv.version}</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
