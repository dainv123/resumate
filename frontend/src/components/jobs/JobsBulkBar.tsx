"use client";

import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/Button";

type JobsBulkBarProps = {
  count: number;
  onCopyLinks: () => void;
  onClear: () => void;
};

export default function JobsBulkBar({
  count,
  onCopyLinks,
  onClear,
}: JobsBulkBarProps) {
  const { t } = useLanguage();
  if (count === 0) return null;

  return (
    <div className="sticky bottom-0 z-20 flex flex-wrap items-center justify-between gap-3 border-t border-border bg-background/95 px-4 py-3 backdrop-blur">
      <p className="text-body-sm text-foreground">
        {t("jobs.bulk.selected", { n: count })}
      </p>
      <div className="flex items-center gap-2">
        <Button type="button" variant="outline" size="sm" onClick={onCopyLinks}>
          {t("jobs.bulk.copyLinks")}
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={onClear}>
          {t("jobs.bulk.clear")}
        </Button>
      </div>
    </div>
  );
}
