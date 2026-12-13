"use client";

import Link from "next/link";
import { Briefcase, Wand2 } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { TruncatedTooltip } from "@/components/ui/truncated-tooltip";
import {
  jobApplicationStageBadgeVariant,
  jobApplicationStageIcon,
} from "@/components/jobs/jobs-derive";
import { cn } from "@/lib/utils";
import { formatJobMeta, type AppliedWeekItem } from "./today-derive";

type AppliedThisWeekProps = {
  items: AppliedWeekItem[];
  className?: string;
};

export default function AppliedThisWeek({
  items,
  className,
}: AppliedThisWeekProps) {
  const { t } = useLanguage();

  return (
    <Card className={cn(className)}>
      <CardHeader>
        <CardTitle>{t("today.appliedWeek.heading")}</CardTitle>
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <div className="flex flex-col items-center gap-3 text-center">
            <CardTitle className="text-sm">
              {t("today.appliedWeek.emptyTitle")}
            </CardTitle>
            <CardDescription>{t("today.appliedWeek.emptyBody")}</CardDescription>
            <Button asChild variant="outline" size="sm">
              <Link href="/dashboard/jobs">
                <Wand2 />
                {t("today.appliedWeek.emptyCta")}
              </Link>
            </Button>
          </div>
        ) : (
          <ul className="divide-y">
            {items.map((item) => {
              const StageIcon = jobApplicationStageIcon(item.stage);
              const label =
                formatJobMeta({
                  title: item.title,
                  company: item.company,
                }) || item.title;
              return (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    className="flex items-center gap-3 py-3 text-sm transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Briefcase className="size-[18px] shrink-0 text-muted-foreground" />
                    <div className="min-w-0 flex-1 space-y-1">
                      <TruncatedTooltip text={label} className="font-medium" />
                      <Badge
                        variant={jobApplicationStageBadgeVariant(item.stage)}
                        icon={StageIcon}
                        className="w-fit"
                      >
                        {t(`jobs.application.stages.${item.stage}`)}
                      </Badge>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
