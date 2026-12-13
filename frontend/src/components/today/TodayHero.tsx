"use client";

import Link from "next/link";
import {
  ArrowRight,
  ChartColumn,
  FolderKanban,
  Upload,
  Wand2,
  type LucideIcon,
} from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/Button";
import {
  Card,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { TruncatedTooltip } from "@/components/ui/truncated-tooltip";
import { cn } from "@/lib/utils";
import {
  NEXT_ACTION_I18N,
  type NextAction,
  type NextActionKind,
} from "./today-derive";

type TodayHeroProps = {
  action: NextAction;
  className?: string;
};

const HERO_ICONS: Record<NextActionKind, LucideIcon> = {
  "upload-cv": Upload,
  "add-project": FolderKanban,
  tailor: Wand2,
  continue: ArrowRight,
};

export default function TodayHero({ action, className }: TodayHeroProps) {
  const { t } = useLanguage();
  const key = NEXT_ACTION_I18N[action.kind];
  const Icon = HERO_ICONS[action.kind];
  const body = action.meta?.trim() || t(`today.hero.${key}.body`);

  return (
    <Card className={cn(className)}>
      <CardHeader className="flex flex-col gap-4 space-y-0 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 space-y-1.5">
          <CardTitle className="text-2xl">{t(`today.hero.${key}.title`)}</CardTitle>
          <TruncatedTooltip
            as="p"
            text={body}
            className="max-w-xl text-sm text-muted-foreground"
          />
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <Button asChild variant="outline">
            <Link href="/dashboard/analytics">
              <ChartColumn aria-hidden />
              {t("today.viewAnalytics")}
            </Link>
          </Button>
          <Button asChild>
            <Link href={action.href}>
              <Icon />
              {t(`today.hero.${key}.cta`)}
            </Link>
          </Button>
        </div>
      </CardHeader>
    </Card>
  );
}
