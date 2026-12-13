/**
 * Pure helpers for Settings. No API / no UI copy.
 */

export const DENSITY_KEY = "resumate.density";
export const DELETE_CONFIRM_TOKEN = "DELETE";

export type DensityPreference = "comfortable" | "compact";
export type SettingsSection =
  | "profile"
  | "preferences"
  | "plan"
  | "privacy";

export const SETTINGS_SECTIONS: SettingsSection[] = [
  "profile",
  "preferences",
  "plan",
  "privacy",
];

/** Query `?section=` for Settings deep-links (e.g. Pro upgrade → plan). */
export function parseSettingsSection(raw: string | null): SettingsSection {
  switch (raw) {
    case "profile":
    case "preferences":
    case "plan":
    case "privacy":
      return raw;
    default:
      return "profile";
  }
}

export function parseDensity(raw: string | null): DensityPreference {
  return raw === "compact" ? "compact" : "comfortable";
}

export function applyDensity(preference: DensityPreference): void {
  localStorage.setItem(DENSITY_KEY, preference);
  if (preference === "compact") {
    document.documentElement.dataset.density = "compact";
    return;
  }
  delete document.documentElement.dataset.density;
}

export function readDensity(): DensityPreference {
  if (typeof window === "undefined") return "comfortable";
  return parseDensity(localStorage.getItem(DENSITY_KEY));
}

export function isGoogleAccount(user: {
  googleId?: string | null;
  password?: string | null;
} | null | undefined): boolean {
  return Boolean(user?.googleId) && !user?.password;
}

export function formatMemberSince(
  createdAt: string | undefined,
  locale: string
): string {
  if (!createdAt) return "-";
  const date = new Date(createdAt);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleDateString(locale === "vi" ? "vi-VN" : "en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function formatPlanLabel(plan: string | undefined): string {
  const value = (plan || "free").trim();
  return value ? value.toUpperCase() : "FREE";
}
