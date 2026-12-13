"use client";

import { useLanguage } from "@/contexts/LanguageContext";
import { cn } from "@/lib/utils";
import { JOBS_VIEWS, type JobsViewId } from "./jobs-derive";

type JobsSavedViewsProps = {
  value: JobsViewId;
  onChange: (view: JobsViewId) => void;
  disabled?: boolean;
};

export default function JobsSavedViews({
  value,
  onChange,
  disabled,
}: JobsSavedViewsProps) {
  const { t } = useLanguage();

  return (
    <div
      className="flex flex-wrap gap-1 border-b border-border"
      role="tablist"
      aria-label={t("jobs.title")}
    >
      {JOBS_VIEWS.map((id) => {
        const active = value === id;
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={active}
            disabled={disabled}
            onClick={() => onChange(id)}
            className={cn(
              "px-3 py-2 text-body-sm transition-colors duration-[var(--motion-fast)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50",
              active
                ? "border-b-2 border-primary text-foreground"
                : "border-b-2 border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            {t(`jobs.views.${id}`)}
          </button>
        );
      })}
    </div>
  );
}
