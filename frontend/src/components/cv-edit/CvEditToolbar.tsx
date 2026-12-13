"use client";

import Link from "next/link";
import { Eye, Save, X } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Badge } from "@/components/ui/badge";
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
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            {t("cvEdit.title")}
          </h1>
          {dirty ? (
            <Badge variant="warning">{t("cvEdit.unsaved")}</Badge>
          ) : null}
        </div>
        {loading ? (
          <Skeleton className="h-4 w-56" />
        ) : filename ? (
          <TruncatedTooltip
            text={filename}
            className="text-sm text-muted-foreground"
          />
        ) : null}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button asChild variant="outline" size="sm">
          <Link href={`/dashboard/cv/${cvId}`}>
            <Eye />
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
          <X />
          {t("common.cancel")}
        </Button>
        <Button
          type="button"
          size="sm"
          onClick={onSave}
          loading={saving}
          disabled={saveDisabled || saving}
        >
          <Save />
          {t("common.save")}
        </Button>
      </div>
    </div>
  );
}
