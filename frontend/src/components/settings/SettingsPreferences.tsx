"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTheme } from "@/contexts/ThemeContext";
import { Button } from "@/components/ui/Button";
import { applyThemePreference } from "@/components/layout/Topbar";
import {
  THEME_PREFERENCE_KEY,
  type ThemePreference,
} from "@/components/layout/nav-config";
import { cn } from "@/lib/utils";
import {
  applyDensity,
  parseDensity,
  readDensity,
  type DensityPreference,
} from "./settings-derive";

type SettingsPreferencesProps = {
  onLanguageToast: () => void;
};

function Segmented<T extends string>({
  value,
  options,
  onChange,
  ariaLabel,
}: {
  value: T;
  options: { id: T; label: string }[];
  onChange: (next: T) => void;
  ariaLabel: string;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className="inline-flex flex-wrap gap-1 rounded-sm border border-border p-1"
    >
      {options.map((opt) => {
        const active = value === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(opt.id)}
            className={cn(
              "rounded-sm px-3 py-1.5 text-body-sm font-medium transition-colors duration-[var(--motion-fast)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              active
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
            )}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

export default function SettingsPreferences({
  onLanguageToast,
}: SettingsPreferencesProps) {
  const {
    t,
    language,
    setLanguage,
    languages,
    isGeoDetectionEnabled,
    setGeoDetectionEnabled,
    redetectLanguage,
    isDetectingLanguage,
  } = useLanguage();
  const { setTheme } = useTheme();
  const [themePref, setThemePref] = useState<ThemePreference>("system");
  const [density, setDensity] = useState<DensityPreference>("comfortable");

  useEffect(() => {
    const raw = localStorage.getItem(THEME_PREFERENCE_KEY) as ThemePreference | null;
    if (raw === "light" || raw === "dark" || raw === "system") {
      setThemePref(raw);
    }
    setDensity(readDensity());
  }, []);

  const handleTheme = (next: ThemePreference) => {
    setThemePref(next);
    applyThemePreference(next, setTheme);
  };

  const handleDensity = (next: DensityPreference) => {
    setDensity(parseDensity(next));
    applyDensity(next);
  };

  return (
    <div className="space-y-8">
      <h2 className="text-h2 text-foreground">{t("settings.preferences")}</h2>

      <div className="space-y-2">
        <label
          htmlFor="settings-language"
          className="block text-sm font-medium text-foreground"
        >
          {t("settings.interfaceLanguage")}
        </label>
        <select
          id="settings-language"
          value={language}
          onChange={(e) => {
            setLanguage(e.target.value as "en" | "vi");
            onLanguageToast();
          }}
          className="flex h-9 w-full max-w-sm rounded-sm border border-input bg-background px-3 text-body text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {languages.map((lang) => (
            <option key={lang.code} value={lang.code}>
              {lang.nativeName}
            </option>
          ))}
        </select>
        <p className="text-body-sm text-muted-foreground">
          {t("settings.chooseLanguage")}
        </p>
      </div>

      <div className="flex flex-col gap-3 rounded-sm border border-border p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 space-y-1">
          <p className="text-sm font-medium text-foreground">
            {t("settings.autoDetectLanguage")}
          </p>
          <p className="text-body-sm text-muted-foreground">
            {t("settings.autoDetectDescription")}
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={isGeoDetectionEnabled}
          onClick={() => setGeoDetectionEnabled(!isGeoDetectionEnabled)}
          className={cn(
            "relative h-6 w-11 shrink-0 rounded-full border border-border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            isGeoDetectionEnabled ? "bg-primary" : "bg-muted"
          )}
        >
          <span
            className={cn(
              "absolute top-0.5 h-5 w-5 rounded-full bg-background shadow transition-transform duration-[var(--motion-fast)]",
              isGeoDetectionEnabled ? "left-5" : "left-0.5"
            )}
          />
        </button>
      </div>

      <div className="space-y-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => void redetectLanguage()}
          loading={isDetectingLanguage}
        >
          {isDetectingLanguage
            ? t("settings.detectingLanguage")
            : t("settings.redetectLanguage")}
        </Button>
        <p className="text-body-sm text-muted-foreground">
          {t("settings.redetectDescription")}
        </p>
      </div>

      <div className="space-y-2">
        <p className="text-sm font-medium text-foreground">{t("settings.theme")}</p>
        <Segmented
          ariaLabel={t("settings.theme")}
          value={themePref}
          onChange={handleTheme}
          options={[
            { id: "light", label: t("settings.themeLight") },
            { id: "dark", label: t("settings.themeDark") },
            { id: "system", label: t("settings.themeSystem") },
          ]}
        />
      </div>

      <div className="space-y-2">
        <p className="text-sm font-medium text-foreground">
          {t("settings.density")}
        </p>
        <Segmented
          ariaLabel={t("settings.density")}
          value={density}
          onChange={handleDensity}
          options={[
            { id: "comfortable", label: t("settings.densityComfortable") },
            { id: "compact", label: t("settings.densityCompact") },
          ]}
        />
        <p className="text-body-sm text-muted-foreground">
          {t("settings.densityHint")}
        </p>
      </div>
    </div>
  );
}
