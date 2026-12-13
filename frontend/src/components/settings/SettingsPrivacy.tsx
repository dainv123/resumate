"use client";

import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/Button";

type SettingsPrivacyProps = {
  exporting?: boolean;
  onExport: () => void;
  onDelete: () => void;
};

export default function SettingsPrivacy({
  exporting,
  onExport,
  onDelete,
}: SettingsPrivacyProps) {
  const { t } = useLanguage();

  return (
    <div className="space-y-6">
      <h2 className="text-h2 text-foreground">
        {t("settings.privacyDataManagement")}
      </h2>

      <div className="space-y-3 rounded-sm border border-border p-4">
        <h3 className="text-body font-medium text-foreground">
          {t("settings.exportYourData")}
        </h3>
        <p className="text-body-sm text-muted-foreground">
          {t("settings.exportDataDesc")}
        </p>
        <Button
          type="button"
          variant="outline"
          onClick={onExport}
          loading={exporting}
        >
          {t("settings.exportData")}
        </Button>
      </div>

      <div className="space-y-3 rounded-sm border border-destructive/40 p-4">
        <h3 className="text-body font-medium text-foreground">
          {t("settings.deleteAccount")}
        </h3>
        <p className="text-body-sm text-muted-foreground">
          {t("settings.deleteAccountDesc")}
        </p>
        <Button type="button" variant="outline" onClick={onDelete}>
          {t("settings.deleteAccount")}
        </Button>
      </div>

      <div className="space-y-1">
        <h3 className="text-body font-medium text-foreground">
          {t("settings.privacyNotice")}
        </h3>
        <p className="text-body-sm text-muted-foreground">
          {t("settings.privacyNoticeDesc")}
        </p>
      </div>
    </div>
  );
}
