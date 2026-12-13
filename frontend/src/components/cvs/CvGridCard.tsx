"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FileText, GitBranch, MoreHorizontal, Wand2 } from "lucide-react";
import type { CV } from "@/lib/cv";
import { useLanguage } from "@/contexts/LanguageContext";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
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
      <div className="flex items-center gap-3 bg-muted/60 px-3 py-3">
        <Avatar className="h-10 w-10 shrink-0 rounded-md border border-border bg-background">
          <AvatarFallback className="rounded-md text-xs font-semibold">
            {initials}
          </AvatarFallback>
        </Avatar>
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
          <FileText
            className="h-4 w-4 shrink-0 text-muted-foreground"
            aria-hidden
          />
          <Badge variant="outline" icon={GitBranch} className="bg-background">
            {t("cvs.card.version", { version: cv.version })}
          </Badge>
          <Badge
            variant={cv.isTailored ? "success" : "neutral"}
            icon={StatusIcon}
          >
            {cv.isTailored
              ? t("cvs.card.statusTailored")
              : t("cvs.card.statusOriginal")}
          </Badge>
        </div>
      </div>

      <CardContent className="space-y-1 p-3">
        <TruncatedTooltip
          as="h3"
          text={cv.originalFileName}
          className="text-sm font-semibold text-foreground"
        />
        <p className="text-xs text-muted-foreground">{usageLabel}</p>
      </CardContent>

      <CardFooter className="justify-between gap-2 p-3 pt-0">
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
