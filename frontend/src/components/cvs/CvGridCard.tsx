"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FileText, MoreHorizontal, Wand2 } from "lucide-react";
import type { CV } from "@/lib/cv";
import { useLanguage } from "@/contexts/LanguageContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/Button";
import { Card, CardFooter, CardHeader } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { TruncatedTooltip } from "@/components/ui/truncated-tooltip";
import { cvThumbInitials, cvUsage } from "./cvs-derive";

type CvGridCardProps = {
  cv: CV;
  onRename: (cv: CV) => void;
  onDuplicate: (cvId: string) => void;
  onDelete: (cvId: string) => void;
  onExportPdf: (cvId: string) => void;
};

export default function CvGridCard({
  cv,
  onRename,
  onDuplicate,
  onDelete,
  onExportPdf,
}: CvGridCardProps) {
  const { t } = useLanguage();
  const router = useRouter();
  const initials = cvThumbInitials(cv);
  const usage = cvUsage(cv);
  const usageLabel =
    usage.source === "tailored"
      ? t("cvs.card.usageTailored", { count: usage.count })
      : t("cvs.card.usageExports", { count: usage.count });
  const StatusIcon = cv.isTailored ? Wand2 : FileText;

  return (
    <Card className="overflow-hidden shadow-none">
      <div className="relative flex aspect-[16/10] items-center justify-center border-b border-border bg-muted">
        <span
          className="select-none text-display font-semibold tracking-tight text-muted-foreground/40"
          aria-hidden
        >
          {initials}
        </span>
        <div className="absolute bottom-3 left-3 flex flex-wrap items-center gap-1.5">
          <Badge variant="outline" className="bg-background/90 backdrop-blur-sm">
            {t("cvs.card.version", { version: cv.version })}
          </Badge>
          <Badge
            variant={cv.isTailored ? "success" : "neutral"}
            icon={StatusIcon}
            className="shadow-sm"
          >
            {cv.isTailored
              ? t("cvs.card.statusTailored")
              : t("cvs.card.statusOriginal")}
          </Badge>
        </div>
      </div>

      <CardHeader className="space-y-1 p-4">
        <TruncatedTooltip
          as="h3"
          text={cv.originalFileName}
          className="text-h3 font-semibold text-foreground"
        />
        <p className="text-caption text-muted-foreground">{usageLabel}</p>
      </CardHeader>

      <CardFooter className="justify-between gap-2 border-t border-border p-3 pt-3">
        <Button asChild variant="table">
          <Link href={`/dashboard/cv/${cv.id}`}>
            <FileText aria-hidden />
            {t("cvs.card.open")}
          </Link>
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="table"
              size="icon-sm"
              aria-label={t("cvs.card.more")}
            >
              <MoreHorizontal />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem
              onSelect={() => router.push(`/dashboard/cv/${cv.id}/edit`)}
            >
              {t("cvs.menu.edit")}
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => onRename(cv)}>
              {t("cvs.menu.rename")}
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => onDuplicate(cv.id)}>
              {t("cvs.menu.duplicate")}
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => onExportPdf(cv.id)}>
              {t("cvs.menu.exportPdf")}
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={() =>
                router.push(`/dashboard/job-tailor?cvId=${cv.id}`)
              }
            >
              {t("cvs.menu.tailor")}
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={() => onDelete(cv.id)}
              className="text-destructive focus:text-destructive"
            >
              {t("cvs.menu.delete")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </CardFooter>
    </Card>
  );
}
