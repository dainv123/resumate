"use client";

import Link from "next/link";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import { NEXT_ACTION_I18N, type NextAction } from "./today-derive";

type TodayHeroProps = {
  action: NextAction;
  className?: string;
};

export default function TodayHero({ action, className }: TodayHeroProps) {
  const { t } = useLanguage();
  const key = NEXT_ACTION_I18N[action.kind];

  return (
    <section
      className={cn(
        "rounded-md border border-border bg-card p-6 text-card-foreground",
        className
      )}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0 space-y-1">
          <h1 className="text-h1 text-foreground">
            {t(`today.hero.${key}.title`)}
          </h1>
          <p className="text-body-sm text-muted-foreground max-w-xl">
            {t(`today.hero.${key}.body`)}
          </p>
        </div>
        <Button asChild variant="primary" className="shrink-0">
          <Link href={action.href}>{t(`today.hero.${key}.cta`)}</Link>
        </Button>
      </div>
    </section>
  );
}
