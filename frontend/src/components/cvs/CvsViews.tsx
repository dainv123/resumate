"use client";

import { useLanguage } from "@/contexts/LanguageContext";
import { cn } from "@/lib/utils";
import { CVS_VIEWS, type CvsViewId } from "./cvs-derive";

type CvsViewsProps = {
  value: CvsViewId;
  onChange: (view: CvsViewId) => void;
  disabled?: boolean;
};

export default function CvsViews({ value, onChange, disabled }: CvsViewsProps) {
  const { t } = useLanguage();

  return (
    <div
      className="flex flex-wrap gap-1 border-b border-border"
      role="tablist"
      aria-label={t("cvs.title")}
    >
      {CVS_VIEWS.map((id) => {
        const active = value === id;
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={active}
            disabled={disabled}
            onClick={() => onChange(id)}
            className={cn(
              "px-3 py-2 text-body-sm transition-colors duration-[var(--motion-fast)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50",
              active
                ? "border-b-2 border-primary text-foreground"
                : "border-b-2 border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            {t(`cvs.views.${id}`)}
          </button>
        );
      })}
    </div>
  );
}
