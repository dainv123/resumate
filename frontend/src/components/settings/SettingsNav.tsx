"use client";

import { useLanguage } from "@/contexts/LanguageContext";
import { cn } from "@/lib/utils";
import {
  SETTINGS_SECTIONS,
  type SettingsSection,
} from "./settings-derive";

const SECTION_LABEL_KEY: Record<SettingsSection, string> = {
  profile: "settings.profile",
  preferences: "settings.preferences",
  plan: "settings.planAndUsage",
  privacy: "settings.privacy",
};

type SettingsNavProps = {
  section: SettingsSection;
  onSectionChange: (section: SettingsSection) => void;
};

export default function SettingsNav({
  section,
  onSectionChange,
}: SettingsNavProps) {
  const { t } = useLanguage();

  return (
    <nav
      className="flex gap-1 overflow-x-auto lg:w-48 lg:shrink-0 lg:flex-col lg:overflow-visible"
      aria-label={t("settings.title")}
    >
      {SETTINGS_SECTIONS.map((id) => {
        const active = section === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => onSectionChange(id)}
            aria-current={active ? "page" : undefined}
            className={cn(
              "shrink-0 rounded-sm px-3 py-2 text-left text-body-sm font-medium transition-colors duration-[var(--motion-fast)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              active
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
            )}
          >
            {t(SECTION_LABEL_KEY[id])}
          </button>
        );
      })}
    </nav>
  );
}
