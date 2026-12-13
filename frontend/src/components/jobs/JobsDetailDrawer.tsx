"use client";

import Link from "next/link";
import { ExternalLink, X } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import AnalysisPanel from "@/components/analysis/AnalysisPanel";
import { Button } from "@/components/ui/Button";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import type { CompatibilityAnalysis } from "@/lib/cv";

export type JobsDetailKind = "jd" | "analysis" | "coverLetter";

export type JobsDetailPayload =
  | {
      kind: "jd";
      title: string;
      company?: string;
      body: string;
    }
  | {
      kind: "analysis";
      analysis: CompatibilityAnalysis;
      jobTitle?: string;
      company?: string;
      tailorHref?: string;
    }
  | { kind: "coverLetter"; body: string };

type JobsDetailDrawerProps = {
  detail: JobsDetailPayload | null;
  onOpenChange: (open: boolean) => void;
};

export default function JobsDetailDrawer({
  detail,
  onOpenChange,
}: JobsDetailDrawerProps) {
  const { t } = useLanguage();
  const open = detail !== null;

  const title =
    detail?.kind === "jd"
      ? t("jobs.detail.jd")
      : detail?.kind === "analysis"
        ? t("analysis.title")
        : t("jobs.detail.coverLetter");

  const analysisDescription =
    detail?.kind === "analysis"
      ? [detail.jobTitle, detail.company].filter(Boolean).join(" · ") ||
        undefined
      : undefined;

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="max-h-[92vh]">
        <DrawerHeader>
          <DrawerTitle>{title}</DrawerTitle>
          {analysisDescription ? (
            <DrawerDescription>{analysisDescription}</DrawerDescription>
          ) : null}
        </DrawerHeader>

        <div className="max-h-[65vh] space-y-4 overflow-y-auto px-4 pb-2">
          {detail?.kind === "jd" ? (
            <div className="space-y-2 text-body text-foreground">
              <p className="text-h3">{detail.title}</p>
              {detail.company ? (
                <p className="text-body-sm text-muted-foreground">
                  {detail.company}
                </p>
              ) : null}
              <p className="whitespace-pre-wrap text-body-sm">{detail.body}</p>
            </div>
          ) : null}

          {detail?.kind === "analysis" ? (
            <AnalysisPanel analysis={detail.analysis} />
          ) : null}

          {detail?.kind === "coverLetter" ? (
            <p className="whitespace-pre-wrap text-body-sm text-foreground">
              {detail.body}
            </p>
          ) : null}
        </div>

        <DrawerFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            <X />
            {detail?.kind === "analysis"
              ? t("analysis.close")
              : t("jobs.detail.close")}
          </Button>
          {detail?.kind === "analysis" && detail.tailorHref ? (
            <Button asChild>
              <Link
                href={detail.tailorHref}
                onClick={() => onOpenChange(false)}
              >
                <ExternalLink />
                {t("analysis.cta.openTailor")}
              </Link>
            </Button>
          ) : null}
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
