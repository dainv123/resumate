"use client";

import Link from "next/link";
import { FileText } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/card";

type CvViewEmptyProps = {
  cvId: string;
};

export default function CvViewEmpty({ cvId }: CvViewEmptyProps) {
  const { t } = useLanguage();

  return (
    <Card>
      <CardContent className="flex flex-col items-center justify-center gap-4 px-6 py-16 text-center">
        <FileText className="h-12 w-12 text-muted-foreground" aria-hidden />
        <div className="space-y-1">
          <h2 className="text-h2 text-foreground">{t("cvView.empty.title")}</h2>
          <p className="text-body-sm text-muted-foreground">
            {t("cvView.empty.body")}
          </p>
        </div>
        <Button asChild variant="primary">
          <Link href={`/dashboard/cv/${cvId}/edit`}>
            {t("cvView.empty.cta")}
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}
