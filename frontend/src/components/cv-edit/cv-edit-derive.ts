import type { CVData } from "@/types/cv.types";

const SKIP_KEYS = new Set([
  "createdAt",
  "lastModified",
  "template",
  "updatedAt",
  "version",
]);

export function sectionIdsFromFormData(formData: CVData): string[] {
  const keys = Object.keys(formData).filter((key) => {
    if (SKIP_KEYS.has(key)) return false;
    const value = formData[key as keyof CVData];
    return value !== undefined && value !== null && value !== "";
  });
  const rest = keys.filter((k) => k !== "contact");
  return keys.includes("contact") ? ["contact", ...rest] : rest;
}

export function titleCaseKey(key: string): string {
  return key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, " $1");
}

export function labelForKey(
  key: string,
  t: (key: string, variables?: Record<string, string | number>) => string
): string {
  const fieldKey = `cvEdit.fields.${key}`;
  const field = t(fieldKey);
  if (field !== fieldKey) return field;

  const sectionKey = `cvEdit.sections.${key}`;
  const section = t(sectionKey);
  if (section !== sectionKey) return section;

  return titleCaseKey(key);
}

export function isFormDirty(a: unknown, b: unknown): boolean {
  return JSON.stringify(a) !== JSON.stringify(b);
}

export function cloneParsedData<T>(data: T): T {
  return JSON.parse(JSON.stringify(data)) as T;
}

export function sectionAnchorId(sectionId: string): string {
  return `cv-section-${sectionId}`;
}
