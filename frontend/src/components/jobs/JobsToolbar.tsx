"use client";

import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import JobsFilterPopover from "./JobsFilterPopover";
import JobsSavedViews from "./JobsSavedViews";
import type {
  JobsFilterState,
  JobsMode,
  JobsViewId,
} from "./jobs-derive";

type JobsToolbarProps = {
  mode: JobsMode;
  onModeChange: (mode: JobsMode) => void;
  count: number;
  view: JobsViewId;
  onViewChange: (view: JobsViewId) => void;
  filter: JobsFilterState;
  onFilterChange: (filter: JobsFilterState) => void;
  onFilterClear: () => void;
  jdSearch: string;
  onJdSearchChange: (value: string) => void;
  onAdd: () => void;
  disabled?: boolean;
};

export default function JobsToolbar({
  mode,
  onModeChange,
  count,
  view,
  onViewChange,
  filter,
  onFilterChange,
  onFilterClear,
  jdSearch,
  onJdSearchChange,
  onAdd,
  disabled,
}: JobsToolbarProps) {
  const { t } = useLanguage();

  return (
    <div className="sticky top-0 z-20 space-y-3 border-b border-border bg-background/95 pb-3 pt-1 backdrop-blur">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-h1 text-foreground">{t("jobs.title")}</h1>
          <p className="text-body-sm text-muted-foreground">
            {mode === "jd"
              ? t("jobs.jdCount", { count })
              : t("jobs.count", { count })}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {mode === "jd" ? (
            <Input
              value={jdSearch}
              onChange={(e) => onJdSearchChange(e.target.value)}
              placeholder={t("jobs.jdSearchPlaceholder")}
              aria-label={t("jobs.jdSearchPlaceholder")}
              className="sm:w-56"
              disabled={disabled}
            />
          ) : (
            <JobsFilterPopover
              value={filter}
              onChange={onFilterChange}
              onClear={onFilterClear}
              disabled={disabled}
            />
          )}
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={onAdd}
            disabled={disabled}
          >
            {t("jobs.addJob")}
          </Button>
        </div>
      </div>

      <div
        className="flex flex-wrap gap-1 border-b border-border"
        role="tablist"
        aria-label={t("jobs.modeLabel")}
      >
        {(["jd", "activity"] as const).map((m) => (
          <button
            key={m}
            type="button"
            role="tab"
            aria-selected={mode === m}
            disabled={disabled}
            onClick={() => onModeChange(m)}
            className={
              mode === m
                ? "border-b-2 border-foreground px-3 py-1.5 text-body-sm font-medium text-foreground"
                : "border-b-2 border-transparent px-3 py-1.5 text-body-sm text-muted-foreground hover:text-foreground"
            }
          >
            {t(`jobs.mode.${m}`)}
          </button>
        ))}
      </div>

      {mode === "activity" ? (
        <JobsSavedViews
          value={view}
          onChange={onViewChange}
          disabled={disabled}
        />
      ) : null}
    </div>
  );
}
