"use client";

import Link from "next/link";
import { Calendar, MoreHorizontal, Trash2 } from "lucide-react";
import type { InterviewPrepPlanSummary } from "@/lib/interview-prep";
import { daysUntilInterviewDate } from "@/lib/interview-prep-utils";
import { useLanguage } from "@/contexts/LanguageContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/Button";
import { Card, CardFooter, CardHeader } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { TruncatedTooltip } from "@/components/ui/truncated-tooltip";
import PrepJdCvLinks from "./PrepJdCvLinks";

type PrepPlanCardProps = {
  plan: InterviewPrepPlanSummary;
  onDelete?: (planId: string) => void;
  deleting?: boolean;
};

export default function PrepPlanCard({
  plan,
  onDelete,
  deleting = false,
}: PrepPlanCardProps) {
  const { t, language } = useLanguage();
  const score = plan.readinessScore ?? 0;
  const daysLeft = daysUntilInterviewDate(plan.interviewDate);
  const radius = 20;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const planHref = `/dashboard/interview-prep/${plan.id}`;
  const locale = language === "vi" ? "vi-VN" : "en-US";
  const title =
    plan.jobDescription?.title?.trim() || t("interviewPrep.title");

  return (
    <Card className="shadow-none">
      <CardHeader className="flex flex-row items-start gap-4 space-y-0 p-4">
        <Link
          href={planHref}
          className="relative h-12 w-12 shrink-0"
          aria-hidden
        >
          <svg className="h-12 w-12 -rotate-90" viewBox="0 0 48 48">
            <circle
              cx="24"
              cy="24"
              r={radius}
              fill="none"
              className="stroke-muted"
              strokeWidth="4"
            />
            <circle
              cx="24"
              cy="24"
              r={radius}
              fill="none"
              className="stroke-primary"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
            />
          </svg>
          <span className="absolute inset-0 flex items-center justify-center text-caption font-semibold text-foreground">
            {score}
          </span>
        </Link>

        <div className="min-w-0 flex-1 space-y-2">
          <div className="min-w-0">
            <Link href={planHref}>
              <TruncatedTooltip
                as="h3"
                text={title}
                className="text-h3 font-semibold text-foreground"
              />
            </Link>
            <PrepJdCvLinks
              className="mt-1"
              jdTitle={
                plan.jobDescription?.company ||
                plan.jobDescription?.title ||
                undefined
              }
              jdId={plan.jobDescription?.id ?? plan.jobDescriptionId}
              cvName={plan.cvName}
              cvId={plan.cvId}
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant={daysLeft <= 3 ? "warning" : "outline"}
              icon={Calendar}
            >
              {daysLeft === 0
                ? t("interviewPrep.hero.interviewToday")
                : t("interviewPrep.hero.daysLeft", { days: daysLeft })}
            </Badge>
            <span className="text-caption text-muted-foreground">
              {new Date(plan.interviewDate).toLocaleDateString(locale)}
            </span>
          </div>
        </div>
      </CardHeader>
      <CardFooter className="justify-between gap-2 border-t border-border p-3">
        <Button asChild variant="table">
          <Link href={planHref}>{t("interviewPrep.list.open")}</Link>
        </Button>
        {onDelete ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="table"
                size="icon-sm"
                aria-label={t("interviewPrep.list.more")}
                disabled={deleting}
              >
                <MoreHorizontal />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                className="text-destructive focus:text-destructive"
                onSelect={() => onDelete(plan.id)}
              >
                <Trash2 className="mr-2 h-4 w-4" aria-hidden />
                {t("common.delete")}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : null}
      </CardFooter>
    </Card>
  );
}
