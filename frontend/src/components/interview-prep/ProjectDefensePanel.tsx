"use client";

import React, { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { ProjectDefenseSheet } from "@/lib/interview-prep";
import { useLanguage } from "@/contexts/LanguageContext";

interface ProjectDefensePanelProps {
  defenses: ProjectDefenseSheet[];
}

export default function ProjectDefensePanel({
  defenses,
}: ProjectDefensePanelProps) {
  const { t } = useLanguage();
  const [openIndex, setOpenIndex] = useState(0);

  if (!defenses.length) {
    return (
      <div className="space-y-3">
        <h3 className="text-body-sm font-semibold text-foreground">
          {t("interviewPrep.defense.title")}
        </h3>
        <p className="text-body-sm text-muted-foreground">
          {t("interviewPrep.defense.empty")}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <h3 className="text-body-sm font-semibold text-foreground">
        {t("interviewPrep.defense.title")}
      </h3>
      <ul className="space-y-4">
        {defenses.map((d, index) => {
          const open = openIndex === index;
          return (
            <li key={d.projectName}>
              <button
                type="button"
                onClick={() => setOpenIndex(open ? -1 : index)}
                className="flex w-full items-center justify-between gap-2 py-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                aria-expanded={open}
              >
                <div className="min-w-0">
                  <p className="text-body-sm font-medium text-foreground">
                    {d.projectName}
                  </p>
                  <p className="text-caption text-muted-foreground">{d.role}</p>
                </div>
                {open ? (
                  <ChevronDown
                    className="h-4 w-4 shrink-0 text-muted-foreground"
                    aria-hidden
                  />
                ) : (
                  <ChevronRight
                    className="h-4 w-4 shrink-0 text-muted-foreground"
                    aria-hidden
                  />
                )}
              </button>
              {open ? (
                <div className="mt-2 space-y-3 text-body-sm text-muted-foreground">
                  <div>
                    <p className="mb-0.5 font-medium text-foreground">
                      {t("interviewPrep.defense.architecture")}
                    </p>
                    <p>{d.architectureDecision}</p>
                  </div>
                  <div>
                    <p className="mb-0.5 font-medium text-foreground">
                      {t("interviewPrep.defense.hardest")}
                    </p>
                    <p>{d.hardestProblem}</p>
                  </div>
                  <div>
                    <p className="mb-0.5 font-medium text-foreground">
                      {t("interviewPrep.defense.outcome")}
                    </p>
                    <p>{d.outcome}</p>
                  </div>
                  {d.followUpQuestions?.length > 0 ? (
                    <div>
                      <p className="mb-1 font-medium text-foreground">
                        {t("interviewPrep.questions.followUps")}
                      </p>
                      <ul className="list-disc space-y-0.5 pl-4">
                        {d.followUpQuestions.map((q) => (
                          <li key={q}>{q}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
