"use client";

import { Save, X } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/Button";

type CvEditFooterProps = {
  dirty?: boolean;
  saving?: boolean;
  saveDisabled?: boolean;
  onSave: () => void;
  onCancel: () => void;
};

export default function CvEditFooter({
  dirty,
  saving,
  saveDisabled,
  onSave,
  onCancel,
}: CvEditFooterProps) {
  const { t } = useLanguage();

  return (
    <div className="sticky bottom-0 z-20 mt-6 border-t border-border bg-background/95 py-3 backdrop-blur">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {dirty ? (
          <Badge variant="warning">{t("cvEdit.unsaved")}</Badge>
        ) : (
          <p className="text-sm text-muted-foreground">
            {t("cvEdit.footer.hint")}
          </p>
        )}
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onCancel}
            disabled={saving}
          >
            <X />
            {t("common.cancel")}
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={onSave}
            loading={saving}
            disabled={saveDisabled || saving}
          >
            <Save />
            {t("common.save")}
          </Button>
        </div>
      </div>
    </div>
  );
}
