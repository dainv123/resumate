"use client";

import { useLanguage } from "@/contexts/LanguageContext";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { WorkspaceTab } from "./workspace-derive";

const TAB_KEYS: Record<WorkspaceTab, string> = {
  overview: "workspace.tabs.overview",
  cv: "workspace.tabs.cv",
  results: "workspace.tabs.results",
  notes: "workspace.tabs.notes",
};

/** Tab order: Overview → CV → Results → Notes. */
const TABS: WorkspaceTab[] = ["overview", "cv", "results", "notes"];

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
    <Tabs
      value={tab}
      onValueChange={(v) => onTabChange(v as WorkspaceTab)}
      className="w-full"
    >
      <TabsList aria-label={t("workspace.title")} className="h-8">
        {TABS.map((id) => (
          <TabsTrigger
            key={id}
            value={id}
            id={`workspace-tab-${id}`}
            className="px-3"
          >
            {t(TAB_KEYS[id])}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
