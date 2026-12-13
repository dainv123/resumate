"use client";

import { Briefcase, Plus } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/Button";

type JobsEmptyProps = {
  onAdd: () => void;
};

export default function JobsEmpty({ onAdd }: JobsEmptyProps) {
  const { t } = useLanguage();

  return (
    <div className="flex flex-col items-center justify-center gap-4 px-6 py-16 text-center">
      <Briefcase className="h-12 w-12 text-muted-foreground" aria-hidden />
      <div className="space-y-1">
        <h2 className="text-h2 text-foreground">{t("jobs.empty.title")}</h2>
        <p className="text-body-sm text-muted-foreground">
          {t("jobs.empty.body")}
        </p>
      </div>
      <Button type="button" variant="primary" onClick={onAdd}>
        <Plus aria-hidden />
        {t("jobs.empty.cta")}
      </Button>
    </div>
  );
}
