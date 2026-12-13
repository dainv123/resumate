"use client";

import Link from "next/link";
import {
  Download,
  FileText,
  MoreHorizontal,
  Pencil,
  Share2,
  Wand2,
} from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/Button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { TruncatedTooltip } from "@/components/ui/truncated-tooltip";
import type { CvTypeBadge } from "./cv-view-derive";

type CvViewToolbarProps = {
  cvId: string;
  filename?: string | null;
  typeBadge?: CvTypeBadge | null;
  loading?: boolean;
  exporting?: boolean;
  canExport?: boolean;
  onTailor: () => void;
  onExport: (format: "pdf" | "word" | "ats") => void;
  onCustomPdf: () => void;
  onRename: () => void;
  onDelete: () => void;
};

export default function CvViewToolbar({
  cvId,
  filename,
  typeBadge,
  loading,
  exporting,
  canExport,
  onTailor,
  onExport,
  onCustomPdf,
  onRename,
  onDelete,
}: CvViewToolbarProps) {
  const { t } = useLanguage();

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            {t("cvView.title")}
          </h1>
          {loading ? (
            <Skeleton className="h-5 w-16 rounded-full" />
          ) : typeBadge ? (
            <Badge
              variant={typeBadge === "tailored" ? "success" : "neutral"}
              icon={typeBadge === "tailored" ? Wand2 : FileText}
            >
              {typeBadge === "tailored"
                ? t("cvView.badge.tailored")
                : t("cvView.badge.original")}
            </Badge>
          ) : null}
        </div>
        {loading ? (
          <Skeleton className="h-4 w-56" />
        ) : filename ? (
          <TruncatedTooltip
            as="p"
            text={filename}
            className="text-sm text-muted-foreground"
          />
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button asChild size="sm">
          <Link href={`/dashboard/cv/${cvId}/edit`}>
            <Pencil />
            {t("cvView.edit")}
          </Link>
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onTailor}
          disabled={loading}
        >
          <Share2 />
          {t("cvView.tailor")}
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={loading || !canExport || exporting}
            >
              <Download />
              {t("cvView.export")}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onSelect={() => onCustomPdf()}>
              {t("cvView.exportCustomPdf")}
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => onExport("pdf")}>
              {t("cvView.exportPdf")}
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => onExport("word")}>
              {t("cvView.exportWord")}
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => onExport("ats")}>
              {t("cvView.exportAts")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              disabled={loading}
              aria-label={t("cvView.more")}
            >
              <MoreHorizontal />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onSelect={onRename}>
              {t("cvView.rename")}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onSelect={onDelete}
              className="text-destructive focus:text-destructive"
            >
              {t("cvView.delete.confirm")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
