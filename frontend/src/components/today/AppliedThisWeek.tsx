"use client";

import Link from "next/link";
import { Briefcase } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/Button";
import { TruncatedTooltip } from "@/components/ui/truncated-tooltip";
import { cn } from "@/lib/utils";
import type { AppliedWeekItem } from "./today-derive";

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
    <section
      className={cn(
        "rounded-md border border-border bg-card text-card-foreground",
        className
      )}
    >
      <div className="border-b border-border px-4 py-3">
        <h2 className="text-h2 text-foreground">
          {t("today.appliedWeek.heading")}
        </h2>
      </div>
      {items.length === 0 ? (
        <div className="flex flex-col items-center gap-3 px-4 py-8 text-center">
          <p className="text-h3 text-foreground">
            {t("today.appliedWeek.emptyTitle")}
          </p>
          <p className="text-body-sm text-muted-foreground">
            {t("today.appliedWeek.emptyBody")}
          </p>
          <Button asChild variant="outline" size="sm">
            <Link href="/dashboard/job-tailor">
              {t("today.appliedWeek.emptyCta")}
            </Link>
          </Button>
        </div>
      ) : (
        <ul className="divide-y divide-border">
          {items.map((item) => (
            <li key={item.id}>
              <Link
                href={item.href}
                className="flex items-center gap-3 px-4 py-3 text-body transition-colors duration-[var(--motion-fast)] hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Briefcase className="h-[18px] w-[18px] shrink-0 text-muted-foreground" />
                <TruncatedTooltip
                  text={t("today.appliedWeek.row", {
                    name: item.originalFileName,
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
