"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { Eye, ExternalLink, FileText } from "lucide-react";
import { toast } from "sonner";
import type { CV, CvCoverLetter, CvMatchingAnalysis } from "@/lib/cv";
import {
  jobApplicationsApi,
  type JobApplication,
  type JobApplicationStage,
} from "@/lib/job-applications";
import { useLanguage } from "@/contexts/LanguageContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/Button";
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { TruncatedTooltip } from "@/components/ui/truncated-tooltip";
import type { JobsDetailPayload } from "./JobsDetailDrawer";
import {
  artifactsForJd,
  buildJobTailorLink,
  cvCandidatesForJd,
  JOB_APPLICATION_STAGES,
  jobApplicationStageBadgeVariant,
  type JdListRow,
} from "./jobs-derive";

type JobsJdDetailDrawerProps = {
  row: JdListRow | null;
  cvs: CV[];
  analyses: CvMatchingAnalysis[];
  coverLetters: CvCoverLetter[];
  application: JobApplication | null;
  appsReady: boolean;
  onOpenChange: (open: boolean) => void;
  onOpenArtifact: (detail: JobsDetailPayload) => void;
};

function analysisPayload(
  a: CvMatchingAnalysis,
  jd: Pick<JdListRow, "id" | "title" | "company">
): JobsDetailPayload {
  return {
    kind: "analysis",
    analysis: {
      score: a.score,
      matchedSkills: a.matchedSkills || [],
      missingSkills: a.missingSkills || [],
      matchedExperience: [],
      missingRequirements: [],
      suggestions: a.suggestions || [],
      strengths: a.strengths || [],
    },
    jobTitle: jd.title,
    company: jd.company,
    tailorHref: buildJobTailorLink({
      cvId: a.cvId,
      jobDescriptionId: jd.id,
    }),
  };
}

async function invalidateApplicationQueries(
  queryClient: ReturnType<typeof useQueryClient>
) {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: ["job-applications"] }),
    queryClient.invalidateQueries({
      queryKey: ["analytics", "applications-summary"],
    }),
  ]);
}

export default function JobsJdDetailDrawer({
  row,
  cvs,
  analyses,
  coverLetters,
  application,
  appsReady,
  onOpenChange,
  onOpenArtifact,
}: JobsJdDetailDrawerProps) {
  const { t } = useLanguage();
  const router = useRouter();
  const queryClient = useQueryClient();
  const open = row !== null;
  const artifacts = row
    ? artifactsForJd(row.id, cvs, analyses, coverLetters)
    : null;
  const cvCandidates = row
    ? cvCandidatesForJd(row.id, cvs, analyses, coverLetters)
    : [];

  const [cvId, setCvId] = useState("");
  const [mutating, setMutating] = useState(false);

  useEffect(() => {
    setCvId("");
  }, [row?.id]);

  const handleTrack = async () => {
    if (!row || mutating) return;
    setMutating(true);
    try {
      await jobApplicationsApi.create({
        title: row.title,
        company: row.company,
        jobDescriptionId: row.id,
        stage: "applied",
        source: "jobs",
        ...(cvId ? { cvId } : {}),
      });
      await invalidateApplicationQueries(queryClient);
      toast.success(
        t("jobs.toast.applicationTracked", { title: row.title })
      );
    } catch {
      toast.error(
        t("jobs.toast.applicationTrackFailed", { title: row.title })
      );
    } finally {
      setMutating(false);
    }
  };

  const handleStageChange = async (next: string) => {
    if (!application || !row || mutating) return;
    const stage = next as JobApplicationStage;
    if (stage === application.stage) return;
    setMutating(true);
    try {
      await jobApplicationsApi.update(application.id, { stage });
      await invalidateApplicationQueries(queryClient);
      toast.success(
        t("jobs.toast.stageUpdated", {
          title: row.title,
          stage: t(`jobs.application.stages.${stage}`),
        })
      );
    } catch {
      toast.error(
        t("jobs.toast.stageUpdateFailed", { title: row.title })
      );
    } finally {
      setMutating(false);
    }
  };

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="flex max-h-[90vh] w-full flex-col">
        <DrawerHeader>
          <DrawerTitle>{row?.title ?? t("jobs.detail.jd")}</DrawerTitle>
        </DrawerHeader>
        {row && artifacts ? (
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 pb-2">
            <dl className="grid gap-2 text-body-sm sm:grid-cols-2">
              <div>
                <dt className="text-muted-foreground">
                  {t("jobs.addDrawer.company")}
                </dt>
                <dd className="text-foreground">{row.company || "-"}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">
                  {t("jobs.addDrawer.location")}
                </dt>
                <dd className="text-foreground">{row.location || "-"}</dd>
              </div>
            </dl>
            <div>
              <p className="mb-1 text-body-sm text-muted-foreground">
                {t("jobs.addDrawer.description")}
              </p>
              <pre className="max-h-40 overflow-y-auto whitespace-pre-wrap rounded-md border border-border bg-muted/30 p-3 text-body-sm text-foreground">
                {row.description}
              </pre>
            </div>

            <section className="space-y-3 rounded-md border border-border p-3">
              <h3 className="text-body font-medium text-foreground">
                {t("jobs.application.title")}
              </h3>
              {application ? (
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <Badge
                    variant={jobApplicationStageBadgeVariant(application.stage)}
                  >
                    {t(`jobs.application.stages.${application.stage}`)}
                  </Badge>
                  <div className="min-w-0 flex-1">
                    <label
                      htmlFor="jobs-application-stage"
                      className="mb-1 block text-caption text-muted-foreground"
                    >
                      {t("jobs.application.stage")}
                    </label>
                    <select
                      id="jobs-application-stage"
                      className="h-9 w-full rounded-md border border-border bg-background px-3 text-body-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
                      value={application.stage}
                      disabled={mutating}
                      onChange={(e) => void handleStageChange(e.target.value)}
                    >
                      {JOB_APPLICATION_STAGES.map((stage) => (
                        <option key={stage} value={stage}>
                          {t(`jobs.application.stages.${stage}`)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  {cvCandidates.length > 0 ? (
                    <div>
                      <label
                        htmlFor="jobs-application-cv"
                        className="mb-1 block text-caption text-muted-foreground"
                      >
                        {t("jobs.application.cvOptional")}
                      </label>
                      <select
                        id="jobs-application-cv"
                        className="h-9 w-full rounded-md border border-border bg-background px-3 text-body-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
                        value={cvId}
                        disabled={mutating}
                        onChange={(e) => setCvId(e.target.value)}
                      >
                        <option value="">
                          {t("jobs.application.cvNone")}
                        </option>
                        {cvCandidates.map((cv) => (
                          <option key={cv.id} value={cv.id}>
                            {cv.originalFileName}
                          </option>
                        ))}
                      </select>
                    </div>
                  ) : null}
                  <Button
                    type="button"
                    variant="outline"
                    disabled={!appsReady || mutating}
                    onClick={() => void handleTrack()}
                  >
                    {t("jobs.application.track")}
                  </Button>
                </div>
              )}
            </section>

            <section className="space-y-2">
              <h3 className="text-body font-medium text-foreground">
                {t("jobs.jdDetail.tailored", {
                  count: artifacts.tailored.length,
                })}
              </h3>
              {artifacts.tailored.length === 0 ? (
                <p className="text-caption text-muted-foreground">
                  {t("jobs.jdDetail.empty")}
                </p>
              ) : (
                <ul className="divide-y divide-border rounded-md border border-border">
                  {artifacts.tailored.map((cv) => (
                    <li
                      key={cv.id}
                      className="flex items-center gap-2 px-3 py-2"
                    >
                      <TruncatedTooltip
                        as="span"
                        text={cv.originalFileName}
                        className="min-w-0 flex-1 text-body-sm text-foreground"
                      />
                      <div className="flex shrink-0 items-center gap-1">
                        <Button asChild variant="primary" size="icon-sm">
                          <Link
                            href={`/dashboard/cv/${cv.id}`}
                            aria-label={t("jobs.jdDetail.openCv")}
                          >
                            <FileText />
                          </Link>
                        </Button>
                        <Button asChild variant="primary" size="icon-sm">
                          <Link
                            href={buildJobTailorLink({
                              jobDescriptionId: row.id,
                              cvId: cv.originalCvId,
                            })}
                            aria-label={t("jobs.row.openTailor")}
                          >
                            <ExternalLink />
                          </Link>
                        </Button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="space-y-2">
              <h3 className="text-body font-medium text-foreground">
                {t("jobs.jdDetail.analyses", {
                  count: artifacts.analyses.length,
                })}
              </h3>
              {artifacts.analyses.length === 0 ? (
                <p className="text-caption text-muted-foreground">
                  {t("jobs.jdDetail.empty")}
                </p>
              ) : (
                <ul className="divide-y divide-border rounded-md border border-border">
                  {artifacts.analyses.map((a) => {
                    const label = a.cv?.originalFileName
                      ? `${t("jobs.result.score", { score: a.score })} · ${a.cv.originalFileName}`
                      : t("jobs.result.score", { score: a.score });
                    return (
                      <li
                        key={a.id}
                        className="flex items-center gap-2 px-3 py-2"
                      >
                        <TruncatedTooltip
                          as="span"
                          text={label}
                          className="min-w-0 flex-1 text-body-sm text-foreground"
                        />
                        <div className="flex shrink-0 items-center gap-1">
                          <Button
                            type="button"
                            variant="primary"
                            size="icon-sm"
                            aria-label={t("jobs.row.viewAnalysis")}
                            onClick={() =>
                              onOpenArtifact(analysisPayload(a, row))
                            }
                          >
                            <Eye />
                          </Button>
                          {a.cvId ? (
                            <>
                              <Button asChild variant="primary" size="icon-sm">
                                <Link
                                  href={`/dashboard/cv/${a.cvId}`}
                                  aria-label={t("jobs.jdDetail.openCv")}
                                >
                                  <FileText />
                                </Link>
                              </Button>
                              <Button asChild variant="primary" size="icon-sm">
                                <Link
                                  href={buildJobTailorLink({
                                    jobDescriptionId: row.id,
                                    cvId: a.cvId,
                                  })}
                                  aria-label={t("jobs.row.openTailor")}
                                >
                                  <ExternalLink />
                                </Link>
                              </Button>
                            </>
                          ) : null}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            <section className="space-y-2">
              <h3 className="text-body font-medium text-foreground">
                {t("jobs.jdDetail.letters", {
                  count: artifacts.letters.length,
                })}
              </h3>
              {artifacts.letters.length === 0 ? (
                <p className="text-caption text-muted-foreground">
                  {t("jobs.jdDetail.empty")}
                </p>
              ) : (
                <ul className="divide-y divide-border rounded-md border border-border">
                  {artifacts.letters.map((c) => {
                    const label = c.cv?.originalFileName
                      ? `${t("jobs.result.letterReady")} · ${c.cv.originalFileName}`
                      : t("jobs.result.letterReady");
                    return (
                      <li
                        key={c.id}
                        className="flex items-center gap-2 px-3 py-2"
                      >
                        <TruncatedTooltip
                          as="span"
                          text={label}
                          className="min-w-0 flex-1 text-body-sm text-foreground"
                        />
                        <div className="flex shrink-0 items-center gap-1">
                          <Button
                            type="button"
                            variant="primary"
                            size="icon-sm"
                            aria-label={t("jobs.row.viewCoverLetter")}
                            onClick={() =>
                              onOpenArtifact({
                                kind: "coverLetter",
                                body: c.content,
                              })
                            }
                          >
                            <Eye />
                          </Button>
                          {c.cvId ? (
                            <>
                              <Button asChild variant="primary" size="icon-sm">
                                <Link
                                  href={`/dashboard/cv/${c.cvId}`}
                                  aria-label={t("jobs.jdDetail.openCv")}
                                >
                                  <FileText />
                                </Link>
                              </Button>
                              <Button asChild variant="primary" size="icon-sm">
                                <Link
                                  href={buildJobTailorLink({
                                    jobDescriptionId: row.id,
                                    cvId: c.cvId,
                                  })}
                                  aria-label={t("jobs.row.openTailor")}
                                >
                                  <ExternalLink />
                                </Link>
                              </Button>
                            </>
                          ) : null}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          </div>
        ) : null}
        <DrawerFooter className="flex-row justify-end gap-2 sm:flex-row">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            {t("jobs.detail.close")}
          </Button>
          {row ? (
            <Button
              type="button"
              variant="primary"
              onClick={() => {
                onOpenChange(false);
                router.push(
                  buildJobTailorLink({
                    jobDescriptionId: row.id,
                    cvId: undefined,
                  })
                );
              }}
            >
              {t("jobs.row.openTailor")}
            </Button>
          ) : null}
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
