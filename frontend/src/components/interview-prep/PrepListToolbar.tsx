"use client";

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
    <div className="sticky top-0 z-20 flex flex-col gap-3 border-b border-border bg-background/95 pb-3 pt-1 backdrop-blur sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-h1 text-foreground">{t("interviewPrep.title")}</h1>
        <p className="text-body-sm text-muted-foreground">
          {t("interviewPrep.list.count", { count })}
        </p>
      </div>
      <Button
        type="button"
        variant="primary"
        size="sm"
        onClick={onAdd}
        disabled={disabled}
      >
        {t("interviewPrep.list.newPlan")}
      </Button>
    </div>
  );
}
