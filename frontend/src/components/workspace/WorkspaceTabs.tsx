"use client";

import { useLanguage } from "@/contexts/LanguageContext";
import { cn } from "@/lib/utils";
import type { WorkspaceTab } from "./workspace-derive";

const TAB_KEYS: Record<WorkspaceTab, string> = {
  overview: "workspace.tabs.overview",
  cv: "workspace.tabs.cv",
  results: "workspace.tabs.results",
};

const TABS: WorkspaceTab[] = ["overview", "cv", "results"];

type WorkspaceTabsProps = {
  tab: WorkspaceTab;
  onTabChange: (tab: WorkspaceTab) => void;
};

export default function WorkspaceTabs({
  tab,
  onTabChange,
}: WorkspaceTabsProps) {
  const { t } = useLanguage();

  return (
    <div
      role="tablist"
      aria-label={t("workspace.title")}
      className="flex gap-1 border-b border-border"
    >
      {TABS.map((id) => {
        const active = tab === id;
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={active}
            id={`workspace-tab-${id}`}
            onClick={() => onTabChange(id)}
            className={cn(
              "px-3 py-2 text-body-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              active
                ? "border-b-2 border-primary text-foreground"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {t(TAB_KEYS[id])}
          </button>
        );
      })}
    </div>
  );
}
