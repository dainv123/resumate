"use client";

// Data contract (READ-ONLY): PrepDay[] from lib/interview-prep;
// findTodayPrepDay from lib/interview-prep-utils.

import { useMemo } from "react";
import { PrepDay } from "@/lib/interview-prep";
import { findTodayPrepDay } from "@/lib/interview-prep-utils";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";

interface PrepTimelineProps {
  roadmap: PrepDay[];
  onToggleTask: (dayIndex: number, taskId: string, done: boolean) => void;
  updatingTaskId?: string | null;
}

export default function PrepTimeline({
  roadmap,
  onToggleTask,
  updatingTaskId,
}: PrepTimelineProps) {
  const { t } = useLanguage();
  const todayDay = findTodayPrepDay(roadmap);

  const defaultOpen = useMemo(() => {
    const values: string[] = [];
    for (const day of roadmap) {
      if (
        day.dayIndex === 0 ||
        (todayDay != null && day.dayIndex === todayDay.dayIndex)
      ) {
        values.push(String(day.dayIndex));
      }
    }
    return values;
  }, [roadmap, todayDay]);

  const isToday = (day: PrepDay) =>
    todayDay != null && day.dayIndex === todayDay.dayIndex;

  return (
    <Card className="space-y-3 p-5 shadow-none">
      <h3 className="text-body-sm font-semibold text-foreground">
        {t("interviewPrep.timeline.title")}
      </h3>
      <Accordion
        type="multiple"
        defaultValue={defaultOpen}
        className="w-full"
      >
        {roadmap.map((day) => {
          const doneCount = day.tasks.filter((task) => task.done).length;
          const today = isToday(day);
          return (
            <AccordionItem
              key={`${day.dayIndex}-${day.date}`}
              value={String(day.dayIndex)}
            >
              <AccordionTrigger className="hover:no-underline">
                <span className="flex min-w-0 flex-1 flex-col gap-0.5 pr-2 text-left">
                  <span className="flex flex-wrap items-center gap-2">
                    <span>
                      {day.daysUntilInterview === 0
                        ? t("interviewPrep.timeline.interviewDay")
                        : t("interviewPrep.timeline.dayLabel", {
                            days: day.daysUntilInterview,
                            date: day.date,
                          })}
                    </span>
                    {today ? (
                      <Badge variant="default">
                        {t("interviewPrep.timeline.today")}
                      </Badge>
                    ) : null}
                    <span className="text-caption font-normal text-muted-foreground">
                      {doneCount}/{day.tasks.length}
                    </span>
                  </span>
                  <span className="text-caption font-normal text-muted-foreground">
                    {day.theme}
                  </span>
                </span>
              </AccordionTrigger>
              <AccordionContent>
                <ul className="space-y-3">
                  {day.tasks.map((task) => {
                    const updating = updatingTaskId === task.id;
                    return (
                      <li
                        key={task.id}
                        className="flex items-start gap-3"
                      >
                        <Checkbox
                          checked={task.done}
                          disabled={updating || day.dayIndex < 0}
                          className="mt-0.5"
                          aria-label={task.title}
                          onCheckedChange={(checked) =>
                            onToggleTask(
                              day.dayIndex,
                              task.id,
                              checked === true,
                            )
                          }
                        />
                        <div className="min-w-0 flex-1">
                          <p
                            className={cn(
                              "text-body-sm text-foreground",
                              task.done &&
                                "text-muted-foreground line-through",
                            )}
                          >
                            {task.title}
                          </p>
                          <div className="mt-1 flex flex-wrap gap-2">
                            <Badge
                              variant={
                                task.priority === "P1"
                                  ? "destructive"
                                  : task.priority === "P2"
                                    ? "warning"
                                    : "muted"
                              }
                            >
                              {task.priority}
                            </Badge>
                            <span className="text-caption text-muted-foreground">
                              {task.durationMinutes}{" "}
                              {t("interviewPrep.timeline.minutes")}
                            </span>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </AccordionContent>
            </AccordionItem>
          );
        })}
      </Accordion>
    </Card>
  );
}
