"use client";

import { useLanguage } from "@/contexts/LanguageContext";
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
    <div className="sticky bottom-0 z-20 -mx-4 mt-6 border-t border-border bg-background/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-body-sm text-muted-foreground">
          {dirty ? t("cvEdit.unsaved") : t("cvEdit.footer.hint")}
        </p>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onCancel}
            disabled={saving}
          >
            {t("common.cancel")}
          </Button>
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={onSave}
            loading={saving}
            disabled={saveDisabled || saving}
          >
            {t("common.save")}
          </Button>
        </div>
      </div>
    </div>
  );
}
