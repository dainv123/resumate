"use client";

import { useEffect, useMemo, useState } from "react";
import type { JobDescription } from "@/lib/cv";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Input";

export type JdSourceMode = "existing" | "new";

type JdSourcePickerProps = {
  jobDescriptions: JobDescription[];
  selectedJdId: string | null;
  /** Preview text when an existing JD is selected. */
  jobDescription: string;
  onSelectExistingJd: (jd: JobDescription) => void;
  onCreateJd: (data: {
    title: string;
    description: string;
    company?: string;
  }) => void;
  creatingJd?: boolean;
  defaultMode?: JdSourceMode;
  /** Prefill New-job description (e.g. interview-prep onboarding). */
  initialNewDescription?: string;
  className?: string;
};

/**
 * Shared JD source UI (Job Tailor Overview + Prep create Drawer).
 * Existing list / New job (title + company + description + Save).
 */
export default function JdSourcePicker({
  jobDescriptions,
  selectedJdId,
  jobDescription,
  onSelectExistingJd,
  onCreateJd,
  creatingJd,
  defaultMode = "existing",
  initialNewDescription,
  className,
}: JdSourcePickerProps) {
  const { t } = useLanguage();
  const [jdMode, setJdMode] = useState<JdSourceMode>(
    initialNewDescription ? "new" : defaultMode
  );
  const [newTitle, setNewTitle] = useState("");
  const [newCompany, setNewCompany] = useState("");
  const [newDescription, setNewDescription] = useState(
    initialNewDescription ?? ""
  );
  const [jdSearch, setJdSearch] = useState("");

  useEffect(() => {
    if (selectedJdId) setJdMode("existing");
  }, [selectedJdId]);

  const filteredJds = useMemo(() => {
    const q = jdSearch.trim().toLowerCase();
    if (!q) return jobDescriptions;
    return jobDescriptions.filter((jd) => {
      const hay = `${jd.title} ${jd.company ?? ""}`.toLowerCase();
      return hay.includes(q);
    });
  }, [jobDescriptions, jdSearch]);

  const canCreate =
    newTitle.trim().length > 0 && newDescription.trim().length > 0;

  return (
    <div className={className ? `space-y-3 ${className}` : "space-y-3"}>
      <div
        className="flex flex-wrap gap-1 border-b border-border"
        role="tablist"
        aria-label={t("workspace.overview.jdModeLabel")}
      >
        {(["existing", "new"] as const).map((m) => (
          <button
            key={m}
            type="button"
            role="tab"
            aria-selected={jdMode === m}
            onClick={() => setJdMode(m)}
            className={
              jdMode === m
                ? "border-b-2 border-foreground px-3 py-1.5 text-body-sm font-medium text-foreground"
                : "border-b-2 border-transparent px-3 py-1.5 text-body-sm text-muted-foreground hover:text-foreground"
            }
          >
            {t(`workspace.overview.jdMode.${m}`)}
          </button>
        ))}
      </div>

      {jdMode === "existing" ? (
        <div className="space-y-3">
          {jobDescriptions.length > 3 ? (
            <Input
              value={jdSearch}
              onChange={(e) => setJdSearch(e.target.value)}
              placeholder={t("workspace.overview.jdSearch")}
              aria-label={t("workspace.overview.jdSearch")}
            />
          ) : null}
          <div
            className="max-h-48 space-y-1 overflow-y-auto rounded-md border border-border p-1.5"
            role="listbox"
            aria-label={t("workspace.overview.jdSelectLabel")}
          >
            {filteredJds.length === 0 ? (
              <p className="px-2 py-6 text-center text-body-sm text-muted-foreground">
                {t("workspace.overview.jdEmpty")}
              </p>
            ) : (
              filteredJds.map((jd) => {
                const selected = selectedJdId === jd.id;
                return (
                  <button
                    key={jd.id}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onClick={() => onSelectExistingJd(jd)}
                    className={
                      selected
                        ? "w-full rounded-sm border border-primary bg-accent px-3 py-2 text-left"
                        : "w-full rounded-sm border border-transparent px-3 py-2 text-left hover:bg-muted/60"
                    }
                  >
                    <span className="block text-body-sm font-medium text-foreground">
                      {jd.title}
                    </span>
                    {jd.company ? (
                      <span className="block text-caption text-muted-foreground">
                        {jd.company}
                      </span>
                    ) : null}
                  </button>
                );
              })
            )}
          </div>
          {selectedJdId ? (
            <Textarea
              label={t("workspace.overview.jdLabel")}
              value={jobDescription}
              readOnly
              rows={8}
              className="min-h-[160px]"
            />
          ) : null}
        </div>
      ) : (
        <div className="space-y-3">
          <Input
            label={t("workspace.overview.newTitle")}
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder={t("workspace.overview.newTitlePlaceholder")}
            required
          />
          <Input
            label={t("workspace.overview.newCompany")}
            value={newCompany}
            onChange={(e) => setNewCompany(e.target.value)}
            placeholder={t("workspace.overview.newCompanyPlaceholder")}
          />
          <Textarea
            label={t("workspace.overview.jdLabel")}
            value={newDescription}
            onChange={(e) => setNewDescription(e.target.value)}
            rows={8}
            placeholder={t("workspace.overview.jdPlaceholder")}
            className="min-h-[160px]"
            required
          />
          <Button
            type="button"
            variant="primary"
            size="sm"
            disabled={!canCreate || creatingJd}
            loading={creatingJd}
            onClick={() =>
              onCreateJd({
                title: newTitle.trim(),
                description: newDescription.trim(),
                company: newCompany.trim() || undefined,
              })
            }
          >
            {t("workspace.overview.saveJd")}
          </Button>
        </div>
      )}
    </div>
  );
}
