"use client";

import Link from "next/link";
import { Eye } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/skeleton";
import { TruncatedTooltip } from "@/components/ui/truncated-tooltip";

type CvEditToolbarProps = {
  filename?: string | null;
  cvId: string;
  dirty?: boolean;
  saving?: boolean;
  saveDisabled?: boolean;
  loading?: boolean;
  onSave: () => void;
  onCancel: () => void;
};

export default function CvEditToolbar({
  filename,
  cvId,
  dirty,
  saving,
  saveDisabled,
  loading,
  onSave,
  onCancel,
}: CvEditToolbarProps) {
  const { t } = useLanguage();

  return (
    <div className="sticky top-0 z-20 -mx-4 border-b border-border bg-background/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 space-y-0.5">
          <h1 className="!text-foreground text-h1 font-semibold">
            {t("cvEdit.title")}
          </h1>
          {loading ? (
            <Skeleton className="h-4 w-56" />
          ) : filename ? (
            <div className="flex min-w-0 items-baseline gap-2 text-body-sm text-muted-foreground">
              <TruncatedTooltip
                text={filename}
                className="text-body-sm text-muted-foreground"
              />
              {dirty ? (
                <span className="shrink-0 text-foreground">
                  · {t("cvEdit.unsaved")}
                </span>
              ) : null}
            </div>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button asChild variant="outline" size="sm">
            <Link
              href={`/dashboard/cv/${cvId}`}
              className="!text-foreground no-underline"
            >
              <Eye className="h-4 w-4" aria-hidden />
              {t("cvEdit.preview")}
            </Link>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onCancel}
            disabled={saving}
          >
            {t("common.cancel")}
          </Button>
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={onSave}
            loading={saving}
            disabled={saveDisabled || saving}
          >
            {t("common.save")}
          </Button>
        </div>
      </div>
    </div>
  );
}
