"use client";

import { Check } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/Button";
import { TruncatedTooltip } from "@/components/ui/truncated-tooltip";
import { cn } from "@/lib/utils";
import {
  WORKFLOW_STEPS,
  type WorkflowStepId,
} from "./workspace-derive";

const STEP_LABEL_KEY: Record<WorkflowStepId, string> = {
  selectCv: "workspace.steps.selectCv",
  jobDescription: "workspace.steps.jobDescription",
  analyze: "workspace.steps.analyze",
  tailor: "workspace.steps.tailor",
  coverLetter: "workspace.steps.coverLetter",
};

type WorkspaceHeaderProps = {
  subtitle?: string | null;
  completion: Record<WorkflowStepId, boolean>;
  currentStep: WorkflowStepId;
  onOpenRail?: () => void;
};

export default function WorkspaceHeader({
  subtitle,
  completion,
  currentStep,
  onOpenRail,
}: WorkspaceHeaderProps) {
  const { t } = useLanguage();

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            {t("workspace.title")}
          </h1>
          {subtitle ? (
            <TruncatedTooltip
              as="p"
              text={subtitle}
              className="text-sm text-muted-foreground"
            />
          ) : null}
        </div>
        {onOpenRail ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="shrink-0 lg:hidden"
            onClick={onOpenRail}
          >
            {t("workspace.next")}
          </Button>
        ) : null}
      </div>

      <ol className="flex flex-wrap gap-2" aria-label={t("workspace.title")}>
        {WORKFLOW_STEPS.map((step, index) => {
          const done = completion[step];
          const allDone = WORKFLOW_STEPS.every((s) => completion[s]);
          const isCurrent = allDone
            ? step === "coverLetter"
            : currentStep === step;
          return (
            <li
              key={step}
              aria-current={isCurrent ? "step" : undefined}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs",
                done
                  ? "border-border bg-muted/40 text-foreground"
                  : isCurrent
                    ? "border-primary text-foreground"
                    : "border-border text-muted-foreground"
              )}
            >
              <span
                className={cn(
                  "flex size-4 items-center justify-center rounded-full text-[10px]",
                  done
                    ? "bg-primary text-primary-foreground"
                    : "border border-border"
                )}
                aria-hidden
              >
                {done ? <Check className="size-3" /> : index + 1}
              </span>
              <span>{t(STEP_LABEL_KEY[step])}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
