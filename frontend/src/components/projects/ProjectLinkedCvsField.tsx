"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ExternalLink, FileText, Search, Wand2 } from "lucide-react";
import type { CV } from "@/lib/cv";
import { useLanguage } from "@/contexts/LanguageContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { TruncatedTooltip } from "@/components/ui/truncated-tooltip";
import { cn } from "@/lib/utils";

type ProjectLinkedCvsFieldProps = {
  cvs: CV[];
  selectedIds: string[];
  onChange: (ids: string[]) => void;
  disabled?: boolean;
  /** Compact height for Sheet; taller for Drawer */
  maxHeightClass?: string;
};

export default function ProjectLinkedCvsField({
  cvs,
  selectedIds,
  onChange,
  disabled,
  maxHeightClass = "max-h-48",
}: ProjectLinkedCvsFieldProps) {
  const { t } = useLanguage();
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return cvs;
    return cvs.filter((cv) => {
      const name = cv.parsedData?.contact?.name?.toLowerCase() ?? "";
      return (
        name.includes(q) || cv.originalFileName.toLowerCase().includes(q)
      );
    });
  }, [cvs, search]);

  const toggle = (id: string) => {
    if (disabled) return;
    onChange(
      selectedIds.includes(id)
        ? selectedIds.filter((x) => x !== id)
        : [...selectedIds, id]
    );
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-medium text-foreground">
          {t("projectsGrid.form.linkedCvs")}
        </p>
        <span className="text-caption text-muted-foreground">
          {t("projectsGrid.form.linkedSelected", {
            count: selectedIds.length,
          })}
        </span>
      </div>

      {cvs.length > 3 ? (
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("projectsGrid.form.linkedSearch")}
            className="pl-8"
            disabled={disabled}
            aria-label={t("projectsGrid.form.linkedSearch")}
          />
        </div>
      ) : null}

      {filtered.length > 0 ? (
        <div className="flex gap-2 text-caption">
          <button
            type="button"
            className="text-foreground underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
            onClick={() => onChange(filtered.map((cv) => cv.id))}
            disabled={disabled}
          >
            {t("common.selectAll")}
          </button>
          <span className="text-muted-foreground" aria-hidden>
            ·
          </span>
          <button
            type="button"
            className="text-foreground underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
            onClick={() => onChange([])}
            disabled={disabled}
          >
            {t("common.deselectAll")}
          </button>
        </div>
      ) : null}

      <div
        className={cn(
          "space-y-1.5 overflow-y-auto rounded-md border border-border p-1.5",
          maxHeightClass
        )}
        role="group"
        aria-label={t("projectsGrid.form.linkedCvs")}
      >
        {filtered.length === 0 ? (
          <p className="px-2 py-6 text-center text-body-sm text-muted-foreground">
            {search.trim()
              ? t("projectsGrid.form.linkedEmptySearch")
              : t("projectsGrid.form.linkedEmpty")}
          </p>
        ) : (
          filtered.map((cv) => {
            const checked = selectedIds.includes(cv.id);
            const title =
              cv.parsedData?.contact?.name?.trim() || cv.originalFileName;
            const StatusIcon = cv.isTailored ? Wand2 : FileText;
            return (
              <div
                key={cv.id}
                className={cn(
                  "flex items-center gap-3 rounded-sm border px-3 py-2.5 transition-colors",
                  checked
                    ? "border-primary bg-accent"
                    : "border-transparent hover:bg-muted/60",
                  disabled && "opacity-50"
                )}
              >
                <label className="flex min-w-0 flex-1 cursor-pointer items-start gap-3">
                  <input
                    type="checkbox"
                    className="mt-1 h-4 w-4 shrink-0 rounded border-border text-primary focus-visible:ring-2 focus-visible:ring-ring"
                    checked={checked}
                    onChange={() => toggle(cv.id)}
                    disabled={disabled}
                  />
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <TruncatedTooltip
                        as="span"
                        text={title}
                        className="text-body-sm font-medium text-foreground"
                      />
                      <Badge
                        variant={cv.isTailored ? "success" : "neutral"}
                        icon={StatusIcon}
                        className="shrink-0"
                      >
                        {cv.isTailored
                          ? t("cvs.card.statusTailored")
                          : t("cvs.card.statusOriginal")}
                      </Badge>
                    </div>
                    <TruncatedTooltip
                      as="p"
                      text={cv.originalFileName}
                      className="text-caption text-muted-foreground"
                    />
                  </div>
                </label>
                <Button asChild variant="table" size="icon-sm" className="shrink-0">
                  <Link
                    href={`/dashboard/cv/${cv.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={t("projectsGrid.form.linkedOpen")}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <ExternalLink />
                  </Link>
                </Button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
