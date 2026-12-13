"use client";

import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import type { JobsAction, JobsFilterState } from "./jobs-derive";
import { isFilterActive } from "./jobs-derive";

type JobsFilterPopoverProps = {
  value: JobsFilterState;
  onChange: (next: JobsFilterState) => void;
  onClear: () => void;
  disabled?: boolean;
};

const ACTION_OPTIONS: { action: JobsAction; labelKey: string }[] = [
  { action: "analyze", labelKey: "jobs.filter.analyze" },
  { action: "cover-letter", labelKey: "jobs.filter.coverLetter" },
  { action: "tailor", labelKey: "jobs.filter.tailored" },
];

export default function JobsFilterPopover({
  value,
  onChange,
  onClear,
  disabled,
}: JobsFilterPopoverProps) {
  const { t } = useLanguage();
  const active = isFilterActive(value);

  const toggleAction = (action: JobsAction) => {
    const has = value.actions.includes(action);
    onChange({
      ...value,
      actions: has
        ? value.actions.filter((a) => a !== action)
        : [...value.actions, action],
    });
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button type="button" variant="outline" size="sm" disabled={disabled}>
          {t("jobs.filter.trigger")}
          {active ? " ·" : null}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 space-y-4">
        <Input
          value={value.search}
          onChange={(e) => onChange({ ...value, search: e.target.value })}
          placeholder={t("jobs.filter.searchPlaceholder")}
          aria-label={t("jobs.filter.searchPlaceholder")}
        />
        <div className="space-y-2">
          <p className="text-caption text-muted-foreground">
            {t("jobs.filter.actionsHeading")}
          </p>
          {ACTION_OPTIONS.map((opt) => (
            <label
              key={opt.action}
              className="flex items-center gap-2 text-body-sm text-foreground"
            >
              <input
                type="checkbox"
                className="h-4 w-4 rounded-sm border border-input accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                checked={value.actions.includes(opt.action)}
                onChange={() => toggleAction(opt.action)}
              />
              {t(opt.labelKey)}
            </label>
          ))}
        </div>
        {active ? (
          <Button type="button" variant="ghost" size="sm" onClick={onClear}>
            {t("jobs.filter.clear")}
          </Button>
        ) : null}
      </PopoverContent>
    </Popover>
  );
}
