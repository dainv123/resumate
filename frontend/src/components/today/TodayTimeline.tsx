"use client";

import Link from "next/link";
import { FileText, FolderKanban, Sparkles } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { TruncatedTooltip } from "@/components/ui/truncated-tooltip";
import { cn } from "@/lib/utils";
import { TIMELINE_I18N, type TimelineItem } from "./today-derive";

type TodayTimelineProps = {
  items: TimelineItem[];
  className?: string;
};

function Icon({ kind }: { kind: TimelineItem["kind"] }) {
  switch (kind) {
    case "project-added":
      return <FolderKanban className="size-[18px]" />;
    case "cv-tailored":
      return <Sparkles className="size-[18px]" />;
    case "cv-updated":
      return <FileText className="size-[18px]" />;
    default: {
      const _exhaustive: never = kind;
      return _exhaustive;
    }
  }
}

export default function TodayTimeline({ items, className }: TodayTimelineProps) {
  const { t } = useLanguage();

  return (
    <Card className={cn(className)}>
      <CardHeader>
        <CardTitle>{t("today.timeline.heading")}</CardTitle>
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <CardDescription className="text-center">
            {t("today.timeline.empty")}
          </CardDescription>
        ) : (
          <ul className="divide-y">
            {items.map((item) => (
              <li key={item.id}>
                <Link
                  href={item.href}
                  className="flex items-center gap-3 py-3 text-sm transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span className="text-muted-foreground">
                    <Icon kind={item.kind} />
                  </span>
                  <TruncatedTooltip
                    text={t(`today.timeline.${TIMELINE_I18N[item.kind]}`, {
                      name: item.name,
                    })}
                    className="min-w-0 flex-1"
                  />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
