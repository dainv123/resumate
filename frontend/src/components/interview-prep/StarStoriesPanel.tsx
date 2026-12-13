"use client";

// Data contract (READ-ONLY): PlanStarStory from lib/interview-prep.

import { useEffect, useState } from "react";
import { CheckCircle2, RefreshCw, Save } from "lucide-react";
import { PlanStarStory } from "@/lib/interview-prep";
import { useLanguage } from "@/contexts/LanguageContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Input";
import { Label } from "@/components/ui/label";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface StarStoriesPanelProps {
  stories: PlanStarStory[];
  onSave: (
    index: number,
    payload: Partial<PlanStarStory>
  ) => Promise<void>;
  onRegenerate: (index: number) => Promise<void>;
  savingIndex?: number | null;
}

export default function StarStoriesPanel({
  stories,
  onSave,
  onRegenerate,
  savingIndex,
}: StarStoriesPanelProps) {
  const { t } = useLanguage();
  const [drafts, setDrafts] = useState<PlanStarStory[]>(stories);

  useEffect(() => {
    setDrafts(stories);
  }, [stories]);

  const updateField = (
    index: number,
    field: keyof PlanStarStory,
    value: string | boolean
  ) => {
    setDrafts((prev) =>
      prev.map((s, i) => (i === index ? { ...s, [field]: value } : s))
    );
  };

  if (stories.length === 0) {
    return (
      <p className="text-body-sm text-muted-foreground">
        {t("interviewPrep.starStories.empty")}
      </p>
    );
  }

  return (
    <div className="space-y-3">
      <h3 className="text-body-sm font-semibold text-foreground">
        {t("interviewPrep.starStories.title")}
      </h3>
      <div className="space-y-8">
        {drafts.map((story, index) => {
          const busy = savingIndex === index;
          return (
            <div key={story.id} className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <p className="text-body-sm font-medium text-foreground">
                  <span className="tabular-nums text-muted-foreground">
                    {index + 1}.
                  </span>{" "}
                  {story.question}
                </p>
                {story.ready ? (
                  <Badge variant="success">
                    {t("interviewPrep.starStories.ready")}
                  </Badge>
                ) : null}
              </div>
              {(["situation", "task", "action", "result"] as const).map(
                (field) => (
                  <div key={field} className="space-y-1">
                    <Label className="mb-[0.3rem] font-medium text-muted-foreground">
                      {t(`interviewPrep.starStories.${field}`)}
                    </Label>
                    <Textarea
                      rows={2}
                      value={story[field]}
                      onChange={(e) =>
                        updateField(index, field, e.target.value)
                      }
                    />
                  </div>
                )
              )}
              <div className="flex flex-wrap gap-1">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type="button"
                      size="icon-sm"
                      variant="primary"
                      loading={busy}
                      aria-label={t("interviewPrep.starStories.save")}
                      onClick={() =>
                        void onSave(index, {
                          situation: drafts[index].situation,
                          task: drafts[index].task,
                          action: drafts[index].action,
                          result: drafts[index].result,
                        })
                      }
                    >
                      <Save className="h-4 w-4" aria-hidden />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    {t("interviewPrep.starStories.save")}
                  </TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type="button"
                      size="icon-sm"
                      variant="outline"
                      loading={busy}
                      aria-label={t("interviewPrep.starStories.regenerate")}
                      onClick={() => void onRegenerate(index)}
                    >
                      <RefreshCw className="h-4 w-4" aria-hidden />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    {t("interviewPrep.starStories.regenerate")}
                  </TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type="button"
                      size="icon-sm"
                      variant="secondary"
                      loading={busy}
                      aria-label={t("interviewPrep.starStories.markReady")}
                      onClick={() =>
                        void onSave(index, {
                          situation: drafts[index].situation,
                          task: drafts[index].task,
                          action: drafts[index].action,
                          result: drafts[index].result,
                          ready: true,
                        })
                      }
                    >
                      <CheckCircle2 className="h-4 w-4" aria-hidden />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    {t("interviewPrep.starStories.markReady")}
                  </TooltipContent>
                </Tooltip>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
