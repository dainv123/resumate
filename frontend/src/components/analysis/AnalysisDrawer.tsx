"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { ExternalLink, X } from "lucide-react";
import type { CompatibilityAnalysis } from "@/lib/cv";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/Button";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import AnalysisPanel from "./AnalysisPanel";

export type AnalysisPrimaryAction = {
  label: string;
  href?: string;
  onClick?: () => void;
};

type AnalysisDrawerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  analysis: CompatibilityAnalysis | null;
  jobTitle?: string;
  company?: string;
  primaryAction?: AnalysisPrimaryAction;
};

export default function AnalysisDrawer({
  open,
  onOpenChange,
  analysis,
  jobTitle,
  company,
  primaryAction,
}: AnalysisDrawerProps) {
  const { t } = useLanguage();
  const description = jobCompanyLine(jobTitle, company);
  const showPrimary = Boolean(analysis && primaryAction);

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="max-h-[92vh]">
        <DrawerHeader>
          <DrawerTitle>{t("analysis.title")}</DrawerTitle>
          {description ? (
            <DrawerDescription>{description}</DrawerDescription>
          ) : null}
        </DrawerHeader>

        <div className="max-h-[65vh] overflow-y-auto px-4 pb-2">
          <AnalysisPanel analysis={analysis} />
        </div>

        <DrawerFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            <X />
            {t("analysis.close")}
          </Button>
          {showPrimary && primaryAction ? (
            <PrimaryButton
              action={primaryAction}
              onDone={() => onOpenChange(false)}
            />
          ) : null}
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

function jobCompanyLine(
  jobTitle?: string,
  company?: string
): string | undefined {
  const parts = [jobTitle, company].filter(Boolean);
  return parts.length > 0 ? parts.join(" · ") : undefined;
}

function PrimaryButton({
  action,
  onDone,
}: {
  action: AnalysisPrimaryAction;
  onDone: () => void;
}): ReactNode {
  if (action.href) {
    return (
      <Button asChild>
        <Link
          href={action.href}
          onClick={() => {
            action.onClick?.();
            onDone();
          }}
        >
          <ExternalLink />
          {action.label}
        </Link>
      </Button>
    );
  }

  return (
    <Button
      type="button"
      onClick={() => {
        action.onClick?.();
        onDone();
      }}
    >
      {action.label}
    </Button>
  );
}
