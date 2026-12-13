"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  ExternalLink,
  FileText,
  GraduationCap,
  Sparkles,
} from "lucide-react";
import { CV } from "@/lib/cv";
import { interviewPrepApi, QuestionPack } from "@/lib/interview-prep";
import {
  defaultInterviewDate,
  peekInterviewPrepPrefill,
} from "@/lib/interview-prep-onboarding";
import { CreatePrepFormValues } from "@/components/interview-prep/CreatePrepForm";
import { useLanguage } from "@/contexts/LanguageContext";
import Button from "@/components/ui/Button";

function cvOptionLabel(cv: CV, tailoredLabel: string) {
  return cv.isTailored
    ? `${cv.originalFileName} (${tailoredLabel})`
    : cv.originalFileName;
}

const CAPACITY_OPTIONS = [30, 60, 90] as const;
const STEP_COUNT = 4;

interface InterviewPrepOnboardingWizardProps {
  cvs: CV[];
  loading?: boolean;
  onSubmit: (values: CreatePrepFormValues) => void;
  onSkip: () => void;
}

export default function InterviewPrepOnboardingWizard({
  cvs,
  loading,
  onSubmit,
  onSkip,
}: InterviewPrepOnboardingWizardProps) {
  const { t } = useLanguage();
  const prefill = useMemo(() => peekInterviewPrepPrefill(), []);
  const [step, setStep] = useState(0);
  const [cvId, setCvId] = useState(prefill?.cvId ?? "");
  const [jobDescription, setJobDescription] = useState(
    prefill?.jobDescription ?? "",
  );
  const [jdUrl, setJdUrl] = useState("");
  const [jdMode, setJdMode] = useState<"text" | "url">(
    prefill?.jobDescription ? "text" : "text",
  );
  const [resolving, setResolving] = useState(false);
  const [interviewDate, setInterviewDate] = useState(defaultInterviewDate());
  const [dailyCapacityMinutes, setDailyCapacityMinutes] = useState(60);
  const [questionPack] = useState<QuestionPack>("standard");

  useEffect(() => {
    if (!cvId && cvs.length > 0) {
      setCvId(cvs[0].id);
    }
  }, [cvs, cvId]);

  const resolveUrl = async () => {
    if (!jdUrl.trim()) return;
    setResolving(true);
    try {
      const resolved = await interviewPrepApi.resolveJd(jdUrl.trim());
      setJobDescription(resolved.description);
      setJdMode("text");
    } finally {
      setResolving(false);
    }
  };

  const jdReady = jobDescription.trim().length > 50 || jdUrl.trim().length > 0;
  const canNext =
    step === 0 ||
    (step === 1 && cvs.length > 0 && !!cvId) ||
    (step === 2 && jdReady) ||
    step === 3;

  const handleNext = () => {
    if (step < STEP_COUNT - 1) {
      setStep(step + 1);
      return;
    }
    onSubmit({
      jobDescription: jobDescription.trim() || jdUrl.trim(),
      cvId,
      interviewDate,
      dailyCapacityMinutes,
      questionPack,
    });
  };

  const selectedCv = cvs.find((c) => c.id === cvId);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-card rounded-md shadow-2xl border border-border w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-border">
          <div className="flex items-center gap-2 mb-2">
            <GraduationCap className="h-5 w-5 text-foreground" />
            <h2 className="text-lg font-bold text-foreground font-inter">
              {t("interviewPrep.onboarding.title")}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">
              {t("interviewPrep.onboarding.step")
                .replace("{{current}}", String(step + 1))
                .replace("{{total}}", String(STEP_COUNT))}
            </span>
            <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-primary transition-all duration-300"
                style={{ width: `${((step + 1) / STEP_COUNT) * 100}%` }}
              />
            </div>
          </div>
        </div>

        <div className="p-6 space-y-4">
          {step === 0 && (
            <>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {t("interviewPrep.onboarding.intro")}
              </p>
              <ul className="space-y-2 text-sm text-foreground">
                <li className="flex gap-2">
                  <FileText className="h-4 w-4 text-foreground flex-shrink-0 mt-0.5" />
                  {t("interviewPrep.onboarding.bulletJd")}
                </li>
                <li className="flex gap-2">
                  <Sparkles className="h-4 w-4 text-foreground flex-shrink-0 mt-0.5" />
                  {t("interviewPrep.onboarding.bulletRoadmap")}
                </li>
                <li className="flex gap-2">
                  <Calendar className="h-4 w-4 text-foreground flex-shrink-0 mt-0.5" />
                  {t("interviewPrep.onboarding.bulletMock")}
                </li>
              </ul>
            </>
          )}

          {step === 1 && (
            <>
              <p className="text-sm text-muted-foreground">
                {t("interviewPrep.onboarding.pickCv")}
              </p>
              {cvs.length === 0 ? (
                <div className="rounded-lg border border-border bg-card p-4 text-sm text-foreground">
                  <p className="mb-3">{t("interviewPrep.onboarding.noCv")}</p>
                  <Link href="/dashboard/cv/create">
                    <Button size="sm">{t("interviewPrep.onboarding.uploadCv")}</Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-2">
                  <select
                    value={cvId}
                    onChange={(e) => setCvId(e.target.value)}
                    className="w-full border border-border rounded-lg px-3 py-2 text-sm">
                    {cvs.map((cv) => (
                      <option key={cv.id} value={cv.id}>
                        {cvOptionLabel(cv, t("interviewPrep.form.tailoredCv"))}
                      </option>
                    ))}
                  </select>
                  {cvId ? (
                    <Link
                      href={`/dashboard/cv/${cvId}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-foreground hover:underline">
                      <ExternalLink className="h-3.5 w-3.5" />
                      {t("interviewPrep.form.viewCv")}
                    </Link>
                  ) : null}
                </div>
              )}
            </>
          )}

          {step === 2 && (
            <>
              <p className="text-sm text-muted-foreground">
                {t("interviewPrep.onboarding.pasteJd")}
              </p>
              <div className="flex gap-2 mb-2">
                <button
                  type="button"
                  onClick={() => setJdMode("text")}
                  className={`text-xs px-3 py-1 rounded-full ${
                    jdMode === "text"
                      ? "bg-primary text-white"
                      : "bg-muted text-muted-foreground"
                  }`}>
                  {t("interviewPrep.p2.form.jdText")}
                </button>
                <button
                  type="button"
                  onClick={() => setJdMode("url")}
                  className={`text-xs px-3 py-1 rounded-full ${
                    jdMode === "url"
                      ? "bg-primary text-white"
                      : "bg-muted text-muted-foreground"
                  }`}>
                  {t("interviewPrep.p2.form.jdUrl")}
                </button>
              </div>
              {jdMode === "text" ? (
                <textarea
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  rows={8}
                  className="w-full border border-border rounded-lg px-3 py-2 text-sm"
                  placeholder={t("interviewPrep.form.jdPlaceholder")}
                />
              ) : (
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={jdUrl}
                    onChange={(e) => setJdUrl(e.target.value)}
                    className="flex-1 border border-border rounded-lg px-3 py-2 text-sm"
                    placeholder={t("interviewPrep.p2.form.jdUrlPlaceholder")}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    loading={resolving}
                    onClick={resolveUrl}>
                    {t("interviewPrep.p2.form.resolveUrl")}
                  </Button>
                </div>
              )}
            </>
          )}

          {step === 3 && (
            <>
              <p className="text-sm text-muted-foreground mb-3">
                {t("interviewPrep.onboarding.schedule")}
              </p>
              <div className="rounded-lg bg-muted/40 border border-border p-3 text-xs text-muted-foreground space-y-1 mb-4">
                <p className="flex items-center gap-2 flex-wrap">
                  <span className="font-medium text-foreground">CV:</span>{" "}
                  <span className="break-all">
                    {selectedCv?.originalFileName}
                  </span>
                  {cvId ? (
                    <Link
                      href={`/dashboard/cv/${cvId}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-foreground hover:underline">
                      <ExternalLink className="h-3 w-3" />
                      {t("interviewPrep.form.viewCv")}
                    </Link>
                  ) : null}
                </p>
                <p className="line-clamp-2">
                  <span className="font-medium text-foreground">JD:</span>{" "}
                  {(jobDescription || jdUrl).slice(0, 120)}…
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">
                    {t("interviewPrep.form.interviewDate")}
                  </label>
                  <input
                    type="date"
                    value={interviewDate}
                    min={new Date().toISOString().slice(0, 10)}
                    onChange={(e) => setInterviewDate(e.target.value)}
                    className="w-full border border-border rounded-lg px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">
                    {t("interviewPrep.form.capacity")}
                  </label>
                  <select
                    value={dailyCapacityMinutes}
                    onChange={(e) =>
                      setDailyCapacityMinutes(Number(e.target.value))
                    }
                    className="w-full border border-border rounded-lg px-3 py-2 text-sm">
                    {CAPACITY_OPTIONS.map((m) => (
                      <option key={m} value={m}>
                        {t("interviewPrep.form.capacityMinutes").replace(
                          "{{minutes}}",
                          String(m),
                        )}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </>
          )}
        </div>

        <div className="p-6 border-t border-border flex items-center justify-between gap-2">
          <div>
            {step > 0 ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setStep(step - 1)}>
                <ArrowLeft className="h-4 w-4 mr-1" />
                {t("interviewPrep.onboarding.back")}
              </Button>
            ) : (
              <button
                type="button"
                onClick={onSkip}
                className="text-sm text-muted-foreground hover:text-foreground">
                {t("interviewPrep.onboarding.skip")}
              </button>
            )}
          </div>
          <Button
            loading={loading && step === STEP_COUNT - 1}
            disabled={!canNext || (step === 1 && cvs.length === 0)}
            onClick={handleNext}>
            {step === STEP_COUNT - 1 ? (
              t("interviewPrep.onboarding.createPlan")
            ) : (
              <>
                {t("interviewPrep.onboarding.next")}
                <ArrowRight className="h-4 w-4 ml-1" />
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
