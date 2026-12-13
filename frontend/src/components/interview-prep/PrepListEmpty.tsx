"use client";

import { GraduationCap } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/Button";

type PrepListEmptyProps = {
  onAdd: () => void;
};

export default function PrepListEmpty({ onAdd }: PrepListEmptyProps) {
  const { t } = useLanguage();

  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center gap-4 text-center">
      <GraduationCap
        className="h-12 w-12 text-muted-foreground"
        aria-hidden
      />
      <div className="space-y-1">
        <h2 className="text-h2 text-foreground">
          {t("interviewPrep.list.emptyTitle")}
        </h2>
        <p className="text-body-sm text-muted-foreground">
          {t("interviewPrep.list.empty")}
        </p>
      </div>
      <Button type="button" variant="primary" onClick={onAdd}>
        {t("interviewPrep.list.newPlan")}
      </Button>
    </div>
  );
}
