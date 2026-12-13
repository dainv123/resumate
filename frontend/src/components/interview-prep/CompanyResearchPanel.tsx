"use client";

// Data contract (READ-ONLY): CompanyResearchBrief, PrepJobDescriptionSummary from lib/interview-prep.

import { Building2, CheckCircle2, Circle } from "lucide-react";
import {
  CompanyResearchBrief,
  PrepJobDescriptionSummary,
} from "@/lib/interview-prep";
import { useLanguage } from "@/contexts/LanguageContext";
import { Card } from "@/components/ui/card";

interface CompanyResearchPanelProps {
  jobDescription?: PrepJobDescriptionSummary;
  companyResearch?: CompanyResearchBrief;
  onToggleSection?: (sectionId: string, checked: boolean) => void;
  togglingSectionId?: string | null;
}

export default function CompanyResearchPanel({
  jobDescription,
  companyResearch,
  onToggleSection,
  togglingSectionId,
}: CompanyResearchPanelProps) {
  const { t } = useLanguage();
  const sections = companyResearch?.sections ?? [];

  const company = jobDescription?.company?.trim();

  return (
    <Card className="h-full space-y-3 p-5 shadow-none">
      <div className="space-y-1.5">
        <h3 className="text-body-sm font-semibold text-foreground">
          {t("interviewPrep.companyResearch.title")}
        </h3>
        {company ? (
          <p className="flex items-center gap-1.5 text-caption text-muted-foreground">
            <Building2
              className="h-3.5 w-3.5 shrink-0 text-foreground"
              aria-hidden
            />
            <span>{t("interviewPrep.companyResearch.focus")}:</span>
            <span className="font-semibold text-foreground">{company}</span>
          </p>
        ) : null}
      </div>

      {sections.length > 0 ? (
        <ul className="space-y-4">
          {sections.map((section) => {
            const busy = togglingSectionId === section.id;
            return (
              <li key={section.id}>
                <button
                  type="button"
                  disabled={busy || !onToggleSection}
                  onClick={() =>
                    onToggleSection?.(section.id, !section.checked)
                  }
                  className="w-full space-y-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
                >
                  <span className="flex items-center gap-2">
                    {section.checked ? (
                      <CheckCircle2
                        className="h-4 w-4 shrink-0 text-foreground"
                        aria-hidden
                      />
                    ) : (
                      <Circle
                        className="h-4 w-4 shrink-0 text-muted-foreground"
                        aria-hidden
                      />
                    )}
                    <span className="min-w-0 text-body-sm font-medium leading-none text-foreground">
                      {section.title}
                    </span>
                  </span>
                  <p className="whitespace-pre-wrap pl-6 text-caption text-muted-foreground">
                    {section.summary}
                  </p>
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <ul className="space-y-2">
          {(
            [
              "interviewPrep.companyResearch.items.mission",
              "interviewPrep.companyResearch.items.product",
              "interviewPrep.companyResearch.items.news",
              "interviewPrep.companyResearch.items.culture",
              "interviewPrep.companyResearch.items.questions",
            ] as const
          ).map((key) => (
            <li
              key={key}
              className="flex items-start gap-2 text-body-sm text-muted-foreground"
            >
              <span className="mt-0.5 text-foreground" aria-hidden>
                •
              </span>
              <span>{t(key)}</span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
