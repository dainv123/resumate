"use client";

import {
  PREP_TABS,
  type PrepTab,
} from "@/lib/interview-prep-utils";
import { useLanguage } from "@/contexts/LanguageContext";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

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
    <Tabs
      value={tab}
      onValueChange={(v) => onTabChange(v as PrepTab)}
      className="w-full"
    >
      <TabsList
        aria-label={t("interviewPrep.sections.navLabel")}
        className="h-auto w-full flex-wrap justify-start gap-1 sm:h-9 sm:w-auto sm:flex-nowrap"
      >
        {PREP_TABS.map((id) => (
          <TabsTrigger
            key={id}
            value={id}
            id={`prep-tab-${id}`}
            className="px-3"
          >
            {t(LABEL_KEYS[id])}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
