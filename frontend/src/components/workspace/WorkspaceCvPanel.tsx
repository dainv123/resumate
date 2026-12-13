"use client";

import type { CV } from "@/lib/cv";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { TruncatedTooltip } from "@/components/ui/truncated-tooltip";
import { cn } from "@/lib/utils";

type WorkspaceCvPanelProps = {
  cvs: CV[];
  loading?: boolean;
  search: string;
  onSearchChange: (value: string) => void;
  tailoredOnly: boolean;
  onTailoredOnlyChange: (value: boolean) => void;
  selectedCvId?: string | null;
  onSelect: (cv: CV) => void;
};

export default function WorkspaceCvPanel({
  cvs,
  loading,
  search,
  onSearchChange,
  tailoredOnly,
  onTailoredOnlyChange,
  selectedCvId,
  onSelect,
}: WorkspaceCvPanelProps) {
  const { t } = useLanguage();

  return (
    <div className="space-y-3" role="tabpanel" aria-labelledby="workspace-tab-cv">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <Input
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={t("workspace.cvPanel.search")}
          aria-label={t("workspace.cvPanel.search")}
          className="sm:max-w-xs"
        />
        <div className="inline-flex shrink-0 items-center gap-2">
          <Checkbox
            id="workspace-cv-tailored-only"
            checked={tailoredOnly}
            onCheckedChange={(v) => onTailoredOnlyChange(v === true)}
          />
          <Label
            htmlFor="workspace-cv-tailored-only"
            className="whitespace-nowrap text-body-sm font-normal text-foreground"
          >
            {t("workspace.cvPanel.tailoredOnly")}
          </Label>
        </div>
      </div>

      {loading ? (
        <div className="space-y-2" aria-busy="true">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </div>
      ) : cvs.length === 0 ? (
        <div className="flex flex-col items-start gap-2 py-6">
          <p className="text-body text-foreground">
            {t("workspace.cvPanel.filterEmpty")}
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              onSearchChange("");
              onTailoredOnlyChange(false);
            }}
          >
            {t("workspace.cvPanel.clearSearch")}
          </Button>
        </div>
      ) : (
        <ul className="max-h-80 space-y-1 overflow-y-auto rounded-sm border border-border">
          {cvs.map((cv) => {
            const active = cv.id === selectedCvId;
            return (
              <li key={cv.id}>
                <button
                  type="button"
                  onClick={() => onSelect(cv)}
                  className={cn(
                    "flex w-full flex-col items-start gap-0.5 px-3 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    active
                      ? "bg-primary/10 text-foreground"
                      : "hover:bg-accent"
                  )}
                >
                  <TruncatedTooltip
                    text={cv.originalFileName}
                    className="w-full text-body-sm font-medium"
                  />
                  <span className="text-caption text-muted-foreground">
                    {cv.isTailored
                      ? t("workspace.cvPanel.statusTailored")
                      : t("workspace.cvPanel.statusOriginal")}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
