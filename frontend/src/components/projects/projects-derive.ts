/**
 * Pure helpers for Projects grid. No API / no UI copy.
 */

import type { CV } from "@/lib/cv";
import type { Project } from "@/lib/projects";

export const TECH_TAG_LIMIT = 4;
export const LINKED_NAME_LIMIT = 2;

export function isHttpUrl(value?: string): boolean {
  if (!value?.trim()) return false;
  try {
    const u = new URL(value.trim());
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

export function projectCoverLetter(name: string): string {
  const trimmed = name.trim();
  return (trimmed[0] ?? "?").toUpperCase();
}

export function sliceTechTags(techStack: string[]): {
  visible: string[];
  overflow: number;
} {
  const visible = techStack.slice(0, TECH_TAG_LIMIT);
  return { visible, overflow: Math.max(0, techStack.length - TECH_TAG_LIMIT) };
}

export function linkedCvs(project: Project, cvs: CV[]): CV[] {
  const ids = new Set(project.cvIds ?? []);
  return cvs.filter((cv) => ids.has(cv.id));
}

export function filterProjects(
  projects: Project[],
  search: string
): Project[] {
  const q = search.trim().toLowerCase();
  if (!q) return projects;
  return projects.filter((p) => {
    const hay = [
      p.name,
      p.role,
      p.description,
      ...(p.techStack ?? []),
    ]
      .join(" ")
      .toLowerCase();
    return hay.includes(q);
  });
}
