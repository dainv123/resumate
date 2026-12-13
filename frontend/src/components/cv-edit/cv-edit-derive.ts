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

export function arrayItemDomId(path: string, index: number): string {
  return `cv-item-${path.replace(/[^a-zA-Z0-9_-]+/g, "-")}-${index}`;
}

/** Empty entry shapes when adding the first item to an object-array section. */
const DEFAULT_ENTRIES: Record<string, Record<string, string>> = {
  education: {
    school: "",
    degree: "",
    year: "",
    location: "",
    gpa: "",
    honors: "",
  },
  experience: {
    company: "",
    title: "",
    position: "",
    startDate: "",
    endDate: "",
    location: "",
    description: "",
  },
  projects: {
    name: "",
    description: "",
    technologies: "",
    url: "",
  },
  certifications: {
    name: "",
    issuer: "",
    date: "",
  },
  awards: {
    title: "",
    issuer: "",
    date: "",
  },
  volunteer: {
    organization: "",
    role: "",
    startDate: "",
    endDate: "",
    description: "",
  },
  publications: {
    title: "",
    publisher: "",
    date: "",
  },
};

export function defaultEntryForSection(
  sectionKey: string
): Record<string, string> {
  const base = sectionKey.split(".").pop() ?? sectionKey;
  return { ...(DEFAULT_ENTRIES[base] ?? { name: "", description: "" }) };
}

export function isPrimitiveArrayItem(item: unknown): boolean {
  return (
    item === null ||
    item === undefined ||
    typeof item === "string" ||
    typeof item === "number" ||
    typeof item === "boolean"
  );
}

export function emptyItemFromTemplate(
  template: Record<string, unknown>
): Record<string, unknown> {
  if (!template || typeof template !== "object" || Array.isArray(template)) {
    return {};
  }
  return Object.keys(template).reduce(
    (acc, key) => {
      const value = template[key];
      if (Array.isArray(value)) {
        acc[key] = [];
      } else if (typeof value === "object" && value !== null) {
        acc[key] = {};
      } else {
        acc[key] = "";
      }
      return acc;
    },
    {} as Record<string, unknown>
  );
}

/** New array row: primitives → empty primitive; objects → clone shape or section default. */
export function createEmptyArrayItem(
  array: unknown[],
  sectionKey?: string
): unknown {
  const sample = array.find((item) => item !== undefined && item !== null);
  if (sample === undefined) {
    return sectionKey ? defaultEntryForSection(sectionKey) : "";
  }
  switch (typeof sample) {
    case "string":
      return "";
    case "number":
      return 0;
    case "boolean":
      return false;
    case "object":
      if (Array.isArray(sample)) return [];
      return emptyItemFromTemplate(sample as Record<string, unknown>);
    default:
      return "";
  }
}
