"use client";

import Link from "next/link";
import { LayoutDashboard } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/Button";

export default function TodayEmpty() {
  const { t } = useLanguage();

  return (
    <div className="flex flex-col items-center justify-center gap-4 rounded-md border border-border bg-card px-6 py-16 text-center text-card-foreground">
      <LayoutDashboard className="h-12 w-12 text-muted-foreground" aria-hidden />
      <div className="space-y-1">
        <h2 className="text-h2 text-foreground">{t("today.empty.title")}</h2>
        <p className="text-body-sm text-muted-foreground">
          {t("today.empty.body")}
        </p>
      </div>
      <Button asChild variant="primary">
        <Link href="/dashboard/cv">{t("today.empty.cta")}</Link>
      </Button>
    </div>
  );
}
