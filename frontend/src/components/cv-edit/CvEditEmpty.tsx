"use client";

import Link from "next/link";
import { FileText } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/Button";

type CvEditEmptyProps = {
  cvId: string;
};

export default function CvEditEmpty({ cvId }: CvEditEmptyProps) {
  const { t } = useLanguage();

  return (
    <div className="flex flex-col items-center justify-center gap-4 px-6 py-16 text-center">
      <FileText className="h-12 w-12 text-muted-foreground" aria-hidden />
      <div className="space-y-1">
        <h2 className="text-h2 text-foreground">{t("cvEdit.empty.title")}</h2>
        <p className="text-body-sm text-muted-foreground">
          {t("cvEdit.empty.body")}
        </p>
      </div>
      <Button asChild variant="primary">
        <Link href={`/dashboard/cv/${cvId}`}>{t("cvEdit.empty.cta")}</Link>
      </Button>
    </div>
  );
}
