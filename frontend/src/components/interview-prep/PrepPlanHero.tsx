"use client";

import { Calendar, Download, Play, Target } from "lucide-react";
import type { PrepJobDescriptionSummary } from "@/lib/interview-prep";
import { daysUntilInterviewDate } from "@/lib/interview-prep-utils";
import { useLanguage } from "@/contexts/LanguageContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/card";
import PrepJdCvLinks from "./PrepJdCvLinks";

type PrepPlanHeroProps = {
  jobDescription?: PrepJobDescriptionSummary;
  cvName?: string;
  cvId?: string;
  interviewDate: string;
  readinessScore: number;
  isReady?: boolean;
  roadmapPercent: number;
  questionsPracticed: number;
  questionsTotal: number;
  onStartSession: () => void;
  onExport: () => void;
  exporting?: boolean;
};

export default function PrepPlanHero({
  jobDescription,
  cvName,
  cvId,
  interviewDate,
  readinessScore,
  isReady,
  roadmapPercent,
  questionsPracticed,
  questionsTotal,
  onStartSession,
  onExport,
  exporting,
}: PrepPlanHeroProps) {
  const { t, language } = useLanguage();
  const daysLeft = daysUntilInterviewDate(interviewDate);
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (readinessScore / 100) * circumference;
  const locale = language === "vi" ? "vi-VN" : "en-US";

  return (
    <Card className="space-y-6 p-6 shadow-none">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center">
        <div className="relative mx-auto h-24 w-24 shrink-0 lg:mx-0">
          <svg className="h-24 w-24 -rotate-90" viewBox="0 0 100 100">
            <circle
              cx="50"
              cy="50"
              r={radius}
              fill="none"
              className="stroke-muted"
              strokeWidth="8"
            />
            <circle
              cx="50"
              cy="50"
              r={radius}
              fill="none"
              className={isReady ? "stroke-stage-offer" : "stroke-primary"}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-foreground">
            <span className="text-h2 font-semibold">{readinessScore}</span>
            <span className="text-caption text-muted-foreground">/100</span>
          </div>
        </div>

        <div className="min-w-0 flex-1 text-center lg:text-left">
          <p className="mb-1 text-caption uppercase tracking-wide text-muted-foreground">
            {t("interviewPrep.hero.preparingFor")}
          </p>
          <h1 className="text-h1 break-words text-foreground">
            {jobDescription?.title ?? t("interviewPrep.detail.title")}
          </h1>
          <PrepJdCvLinks
            className="mt-2 items-center lg:items-start"
            layout="stack"
            jdTitle={
              jobDescription?.company || jobDescription?.title || undefined
            }
            jdId={jobDescription?.id}
            cvName={cvName}
            cvId={cvId}
          />
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2 lg:justify-start">
            <Badge
              variant={daysLeft <= 2 ? "warning" : "outline"}
              icon={Calendar}
            >
              {daysLeft === 0
                ? t("interviewPrep.hero.interviewToday")
                : t("interviewPrep.hero.daysLeft", { days: daysLeft })}
              {" · "}
              {new Date(interviewDate).toLocaleDateString(locale)}
            </Badge>
            {isReady ? (
              <Badge variant="success" icon={Target}>
                {t("interviewPrep.hero.statusReady")}
              </Badge>
            ) : (
              <Badge variant="muted">
                {t("interviewPrep.hero.statusBuilding")}
              </Badge>
            )}
          </div>
        </div>

        <div className="flex shrink-0 flex-col gap-2 sm:flex-row lg:flex-col">
          <Button type="button" variant="primary" onClick={onStartSession}>
            <Play aria-hidden />
            {t("interviewPrep.today.startSession")}
          </Button>
          <Button
            type="button"
            variant="outline"
            loading={exporting}
            onClick={onExport}
          >
            <Download aria-hidden />
            {t("interviewPrep.export.cheatSheet")}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 pt-2 sm:grid-cols-3">
        <div>
          <p className="text-caption text-muted-foreground">
            {t("interviewPrep.hero.roadmapDone")}
          </p>
          <p className="text-h3 font-semibold text-foreground">
            {roadmapPercent}%
          </p>
        </div>
        <div>
          <p className="text-caption text-muted-foreground">
            {t("interviewPrep.hero.questionsDone")}
          </p>
          <p className="text-h3 font-semibold text-foreground">
            {questionsPracticed}/{questionsTotal}
          </p>
        </div>
        <div className="col-span-2 sm:col-span-1">
          <p className="text-caption text-muted-foreground">
            {t("interviewPrep.readiness.title")}
          </p>
          <p className="text-h3 font-semibold text-foreground">
            {isReady
              ? t("interviewPrep.hero.statusReady")
              : t("interviewPrep.hero.statusBuilding")}
          </p>
        </div>
      </div>
    </Card>
  );
}
