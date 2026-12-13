"use client";

import { useLanguage } from "@/contexts/LanguageContext";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CVS_VIEWS, type CvsViewId } from "./cvs-derive";

type CvsViewsProps = {
  value: CvsViewId;
  onChange: (view: CvsViewId) => void;
  disabled?: boolean;
};

export default function CvsViews({ value, onChange, disabled }: CvsViewsProps) {
  const { t } = useLanguage();

  return (
    <Tabs
      value={value}
      onValueChange={(v) => onChange(v as CvsViewId)}
      className="w-full"
    >
      <TabsList aria-label={t("cvs.title")} className="h-8">
        {CVS_VIEWS.map((id) => (
          <TabsTrigger key={id} value={id} disabled={disabled} className="px-3">
            {t(`cvs.views.${id}`)}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
