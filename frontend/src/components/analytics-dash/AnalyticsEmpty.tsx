"use client";

import Link from "next/link";
import { BarChart3, Briefcase } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/Button";

export default function AnalyticsEmpty() {
  const { t } = useLanguage();

  return (
    <div className="flex min-h-[min(28rem,calc(100vh-14rem))] w-full flex-col items-center justify-center gap-4 px-6 text-center">
      <BarChart3 className="h-12 w-12 shrink-0 text-muted-foreground" aria-hidden />
      <div className="mx-auto max-w-md space-y-1">
        <h2 className="text-h2 text-foreground">{t("analyticsDash.empty.title")}</h2>
        <p className="text-body-sm text-muted-foreground">
          {t("analyticsDash.empty.body")}
        </p>
      </div>
      <Button asChild variant="primary">
        <Link href="/dashboard/jobs">
          <Briefcase aria-hidden />
          {t("analyticsDash.empty.cta")}
        </Link>
      </Button>
    </div>
  );
}
