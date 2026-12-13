"use client";

import { Plus } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/Button";

type PrepListToolbarProps = {
  count: number;
  onAdd: () => void;
  disabled?: boolean;
};

export default function PrepListToolbar({
  count,
  onAdd,
  disabled,
}: PrepListToolbarProps) {
  const { t } = useLanguage();

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold tracking-tight">
          {t("interviewPrep.title")}
        </h1>
        <p className="text-sm text-muted-foreground">
          {t("interviewPrep.list.count", { count })}
        </p>
      </div>
      <Button type="button" size="sm" onClick={onAdd} disabled={disabled}>
        <Plus />
        {t("interviewPrep.list.newPlan")}
      </Button>
    </div>
  );
}
