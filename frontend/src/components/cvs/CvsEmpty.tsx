"use client";

import { FileText, Upload } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/Button";

type CvsEmptyProps = {
  onUpload: () => void;
};

export default function CvsEmpty({ onUpload }: CvsEmptyProps) {
  const { t } = useLanguage();

  return (
    <div className="flex flex-col items-center justify-center gap-4 px-6 py-16 text-center">
      <FileText className="h-12 w-12 text-muted-foreground" aria-hidden />
      <div className="space-y-1">
        <h2 className="text-h2 text-foreground">{t("cvs.empty.title")}</h2>
        <p className="text-body-sm text-muted-foreground">
          {t("cvs.empty.body")}
        </p>
      </div>
      <Button type="button" variant="primary" onClick={onUpload}>
        <Upload aria-hidden />
        {t("cvs.empty.cta")}
      </Button>
    </div>
  );
}
