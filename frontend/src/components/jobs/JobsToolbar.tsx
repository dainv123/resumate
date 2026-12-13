"use client";

import { Plus, Search } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import JobsFilterPopover from "./JobsFilterPopover";
import type { JobsFilterState, JobsMode } from "./jobs-derive";

type JobsToolbarProps = {
  mode: JobsMode;
  onModeChange: (mode: JobsMode) => void;
  count: number;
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
  filter,
  onFilterChange,
  onFilterClear,
  jdSearch,
  onJdSearchChange,
  onAdd,
  disabled,
}: JobsToolbarProps) {
  const { t } = useLanguage();
  const searchValue = mode === "jd" ? jdSearch : filter.search;
  const searchPlaceholder =
    mode === "jd"
      ? t("jobs.jdSearchPlaceholder")
      : t("jobs.filter.searchPlaceholder");
  const onSearchChange = (value: string) => {
    if (mode === "jd") onJdSearchChange(value);
    else onFilterChange({ ...filter, search: value });
  };

  return (
    <div className="sticky top-0 z-20 space-y-3 bg-background/95 pb-1 pt-1 backdrop-blur">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            {t("jobs.title")}
          </h1>
          <p className="text-sm text-muted-foreground">
            {mode === "jd"
              ? t("jobs.jdCount", { count })
              : t("jobs.count", { count })}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="min-w-[12rem] flex-1 sm:max-w-xs sm:flex-none">
            <Input
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              leftIcon={<Search className="h-4 w-4" aria-hidden />}
              disabled={disabled}
            />
          </div>
          {mode === "activity" ? (
            <JobsFilterPopover
              value={filter}
              onChange={onFilterChange}
              onClear={onFilterClear}
              disabled={disabled}
            />
          ) : null}
          <Button type="button" size="sm" onClick={onAdd} disabled={disabled}>
            <Plus aria-hidden />
            {t("jobs.addJob")}
          </Button>
        </div>
      </div>

      <Tabs
        value={mode}
        onValueChange={(v) => onModeChange(v as JobsMode)}
        className="w-full"
      >
        <TabsList aria-label={t("jobs.modeLabel")} className="h-8">
          {(["jd", "activity"] as const).map((m) => (
            <TabsTrigger key={m} value={m} disabled={disabled} className="px-3">
              {t(`jobs.mode.${m}`)}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
    </div>
  );
}
