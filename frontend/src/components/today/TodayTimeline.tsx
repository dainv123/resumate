"use client";

import Link from "next/link";
import { FileText, FolderKanban, Sparkles } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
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
      return <FolderKanban className="h-[18px] w-[18px]" />;
    case "cv-tailored":
      return <Sparkles className="h-[18px] w-[18px]" />;
    case "cv-updated":
      return <FileText className="h-[18px] w-[18px]" />;
    default: {
      const _exhaustive: never = kind;
      return _exhaustive;
    }
  }
}

export default function TodayTimeline({ items, className }: TodayTimelineProps) {
  const { t } = useLanguage();

  return (
    <section
      className={cn(
        "rounded-md border border-border bg-card text-card-foreground",
        className
      )}
    >
      <div className="border-b border-border px-4 py-3">
        <h2 className="text-h2 text-foreground">{t("today.timeline.heading")}</h2>
      </div>
      {items.length === 0 ? (
        <p className="px-4 py-8 text-center text-body-sm text-muted-foreground">
          {t("today.timeline.empty")}
        </p>
      ) : (
        <ul className="divide-y divide-border">
          {items.map((item) => (
            <li key={item.id}>
              <Link
                href={item.href}
                className="flex items-center gap-3 px-4 py-3 text-body transition-colors duration-[var(--motion-fast)] hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="text-muted-foreground">
                  <Icon kind={item.kind} />
                </span>
                <TruncatedTooltip
                  text={t(`today.timeline.${TIMELINE_I18N[item.kind]}`, {
                    name: item.name,
                  })}
                  className="min-w-0 flex-1 text-foreground"
                />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
