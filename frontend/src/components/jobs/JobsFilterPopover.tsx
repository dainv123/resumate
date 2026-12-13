"use client";

import { ListFilter } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/Button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import type { JobsAction, JobsFilterState } from "./jobs-derive";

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
  onClear: _onClear,
  disabled,
}: JobsFilterPopoverProps) {
  const { t } = useLanguage();
  const actionsActive = value.actions.length > 0;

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
          <ListFilter className="h-4 w-4" aria-hidden />
          {t("jobs.filter.trigger")}
          {actionsActive ? ` (${value.actions.length})` : null}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-64 space-y-3">
        <p className="text-xs font-medium text-muted-foreground">
          {t("jobs.filter.actionsHeading")}
        </p>
        <div className="space-y-2">
          {ACTION_OPTIONS.map((opt) => (
            <label
              key={opt.action}
              className="flex items-center gap-2 text-sm text-foreground"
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
        {actionsActive ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="w-full"
            onClick={() => onChange({ ...value, actions: [] })}
          >
            {t("jobs.filter.clear")}
          </Button>
        ) : null}
      </PopoverContent>
    </Popover>
  );
}
