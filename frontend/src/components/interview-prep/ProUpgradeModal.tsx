"use client";

import Link from "next/link";
import { Crown } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/Button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export type ProUpgradeReason = "plans" | "questions" | "mockDrills" | "export";

type ProUpgradeModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  reason: ProUpgradeReason;
};

export default function ProUpgradeModal({
  open,
  onOpenChange,
  reason,
}: ProUpgradeModalProps) {
  const { t } = useLanguage();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Crown className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden />
            {t("interviewPrep.proUpgrade.title")}
          </DialogTitle>
          <DialogDescription>
            {t(`interviewPrep.proUpgrade.${reason}`)}
          </DialogDescription>
        </DialogHeader>

        <ul className="list-inside list-disc space-y-2 text-body-sm text-foreground">
          <li>{t("interviewPrep.proUpgrade.benefitPlans")}</li>
          <li>{t("interviewPrep.proUpgrade.benefitQuestions")}</li>
          <li>{t("interviewPrep.proUpgrade.benefitMock")}</li>
          <li>{t("interviewPrep.proUpgrade.benefitExport")}</li>
        </ul>

        <DialogFooter className="gap-2 sm:justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            {t("interviewPrep.proUpgrade.dismiss")}
          </Button>
          <Button asChild variant="primary">
            <Link
              href="/dashboard/settings?section=plan"
              onClick={() => onOpenChange(false)}
            >
              {t("interviewPrep.proUpgrade.cta")}
            </Link>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
