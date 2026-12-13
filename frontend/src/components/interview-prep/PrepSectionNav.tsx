"use client";

import {
  PREP_TABS,
  type PrepTab,
} from "@/lib/interview-prep-utils";
import { useLanguage } from "@/contexts/LanguageContext";
import { cn } from "@/lib/utils";

const LABEL_KEYS: Record<PrepTab, string> = {
  overview: "interviewPrep.sections.overview",
  practice: "interviewPrep.sections.practice",
  prepare: "interviewPrep.sections.prepare",
  roadmap: "interviewPrep.sections.roadmap",
};

type PrepSectionNavProps = {
  tab: PrepTab;
  onTabChange: (tab: PrepTab) => void;
};

export default function PrepSectionNav({
  tab,
  onTabChange,
}: PrepSectionNavProps) {
  const { t } = useLanguage();

  return (
    <nav
      className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur"
      aria-label={t("interviewPrep.sections.navLabel")}
    >
      <div className="flex gap-1 overflow-x-auto" role="tablist">
        {PREP_TABS.map((id) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              id={`prep-tab-${id}`}
              aria-selected={active}
              aria-controls={`prep-panel-${id}`}
              onClick={() => onTabChange(id)}
              className={cn(
                "shrink-0 px-3 py-2 text-body-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                active
                  ? "border-b-2 border-foreground text-foreground"
                  : "border-b-2 border-transparent text-muted-foreground hover:text-foreground"
              )}
            >
              {t(LABEL_KEYS[id])}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
