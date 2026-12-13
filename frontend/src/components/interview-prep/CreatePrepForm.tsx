"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ExternalLink, Plus, X } from "lucide-react";
import { toast } from "sonner";
import { cvApi, type CV, type JobDescription } from "@/lib/cv";
import type { QuestionPack } from "@/lib/interview-prep";
import { consumeInterviewPrepPrefill } from "@/lib/interview-prep-onboarding";
import { useLanguage } from "@/contexts/LanguageContext";
import JdSourcePicker from "@/components/jobs/JdSourcePicker";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

function cvOptionLabel(cv: CV, tailoredLabel: string) {
  return cv.isTailored
    ? `${cv.originalFileName} (${tailoredLabel})`
    : cv.originalFileName;
}

const CAPACITY_OPTIONS = [30, 60, 90] as const;

export interface CreatePrepFormValues {
  jobDescription: string;
  cvId: string;
  interviewDate: string;
  dailyCapacityMinutes: number;
  questionPack?: QuestionPack;
}

type CreatePrepFormProps = {
  cvs: CV[];
  loading?: boolean;
  onSubmit: (values: CreatePrepFormValues) => void;
  onCancel?: () => void;
  /** When true, omit outer card chrome (used inside Drawer). */
  embedded?: boolean;
  /** Gate JD list fetch (drawer closed = false). Default true. */
  fetchJobDescriptions?: boolean;
};

export default function CreatePrepForm({
  cvs,
  loading,
  onSubmit,
  onCancel,
  embedded,
  fetchJobDescriptions = true,
}: CreatePrepFormProps) {
  const { t } = useLanguage();
  const queryClient = useQueryClient();
  const [selectedJd, setSelectedJd] = useState<JobDescription | null>(null);
  const [cvId, setCvId] = useState("");
  const [interviewDate, setInterviewDate] = useState("");
  const [dailyCapacityMinutes, setDailyCapacityMinutes] = useState(60);
  const [questionPack, setQuestionPack] = useState<QuestionPack>("standard");
  const [prefillJdText, setPrefillJdText] = useState<string | undefined>();

  const { data: jobDescriptions = [] } = useQuery({
    queryKey: ["job-descriptions"],
    queryFn: () => cvApi.listJobDescriptions(),
    enabled: fetchJobDescriptions,
  });

  const createJdMutation = useMutation({
    mutationFn: (data: {
      title: string;
      description: string;
      company?: string;
    }) => cvApi.createJobDescription(data),
    onSuccess: (jd) => {
      void queryClient.invalidateQueries({ queryKey: ["job-descriptions"] });
      setSelectedJd(jd);
      toast(t("jobs.toast.jdCreated"));
    },
    onError: () => toast(t("jobs.toast.jdCreateFailed")),
  });

  useEffect(() => {
    const prefill = consumeInterviewPrepPrefill();
    if (!prefill) return;
    if (prefill.cvId) setCvId(prefill.cvId);
    if (prefill.jobDescription) setPrefillJdText(prefill.jobDescription);
  }, []);

  useEffect(() => {
    if (!cvId && cvs.length > 0) setCvId(cvs[0].id);
  }, [cvs, cvId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedJd?.description.trim()) return;
    onSubmit({
      jobDescription: selectedJd.description,
      cvId,
      interviewDate,
      dailyCapacityMinutes,
      questionPack,
    });
  };

  const selectClass =
    "flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

  const canSubmit =
    Boolean(cvId) &&
    Boolean(interviewDate) &&
    Boolean(selectedJd?.description.trim());

  return (
    <form
      onSubmit={handleSubmit}
      className={cn(
        "space-y-4",
        !embedded && "rounded-md border border-border bg-card p-6"
      )}
    >
      {!embedded ? (
        <div className="space-y-1">
          <h2 className="text-h2 text-foreground">
            {t("interviewPrep.create.title")}
          </h2>
          <p className="text-body-sm text-muted-foreground">
            {t("interviewPrep.create.subtitle")}
          </p>
        </div>
      ) : (
        <p className="text-body-sm text-muted-foreground">
          {t("interviewPrep.create.subtitle")}
        </p>
      )}

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <Label htmlFor="prep-cv">{t("interviewPrep.form.cv")}</Label>
          {cvId ? (
            <Button asChild variant="table" size="sm">
              <Link
                href={`/dashboard/cv/${cvId}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <ExternalLink aria-hidden />
                {t("interviewPrep.form.viewCv")}
              </Link>
            </Button>
          ) : null}
        </div>
        <select
          id="prep-cv"
          value={cvId}
          onChange={(e) => setCvId(e.target.value)}
          className={selectClass}
          required
        >
          <option value="">{t("interviewPrep.form.selectCv")}</option>
          {cvs.map((cv) => (
            <option key={cv.id} value={cv.id}>
              {cvOptionLabel(cv, t("interviewPrep.form.tailoredCv"))}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        <Label>{t("interviewPrep.form.jd")}</Label>
        <JdSourcePicker
          jobDescriptions={jobDescriptions}
          selectedJdId={selectedJd?.id ?? null}
          jobDescription={selectedJd?.description ?? ""}
          onSelectExistingJd={setSelectedJd}
          onCreateJd={(data) => createJdMutation.mutate(data)}
          creatingJd={createJdMutation.isPending}
          initialNewDescription={prefillJdText}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="prep-pack">
          {t("interviewPrep.p2.form.questionPack")}
        </Label>
        <select
          id="prep-pack"
          value={questionPack}
          onChange={(e) => setQuestionPack(e.target.value as QuestionPack)}
          className={selectClass}
        >
          <option value="standard">
            {t("interviewPrep.p2.form.packStandard")}
          </option>
          <option value="faang">{t("interviewPrep.p2.form.packFaang")}</option>
        </select>
        {questionPack === "faang" ? (
          <p className="text-caption text-muted-foreground">
            {t("interviewPrep.p2.form.packFaangHint")}
          </p>
        ) : null}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="prep-date">
            {t("interviewPrep.form.interviewDate")}
          </Label>
          <Input
            id="prep-date"
            type="date"
            value={interviewDate}
            onChange={(e) => setInterviewDate(e.target.value)}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="prep-capacity">
            {t("interviewPrep.form.capacity")}
          </Label>
          <select
            id="prep-capacity"
            value={dailyCapacityMinutes}
            onChange={(e) => setDailyCapacityMinutes(Number(e.target.value))}
            className={selectClass}
          >
            {CAPACITY_OPTIONS.map((m) => (
              <option key={m} value={m}>
                {t("interviewPrep.form.capacityMinutes", { minutes: m })}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-wrap justify-end gap-2 border-t border-border pt-4">
        {onCancel ? (
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={loading}
          >
            <X />
            {t("common.cancel")}
          </Button>
        ) : null}
        <Button
          type="submit"
          loading={loading}
          disabled={!canSubmit || loading}
        >
          <Plus />
          {t("interviewPrep.create.submit")}
        </Button>
      </div>
    </form>
  );
}
