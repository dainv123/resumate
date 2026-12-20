import {
  Home,
  Briefcase,
  FileText,
  FolderKanban,
  GraduationCap,
  BarChart3,
  BookOpenCheck,
  Settings,
  type LucideIcon,
} from "lucide-react";

export type AppNavItem = {
  id: string;
  /** Locale key under shell.nav.* — components call t(labelKey) */
  labelKey: string;
  href: string;
  icon: LucideIcon;
};

/** READ-ONLY route targets — presentation only; do not invent APIs. */
export const PRIMARY_NAV: AppNavItem[] = [
  { id: "today", labelKey: "shell.nav.today", href: "/dashboard", icon: Home },
  {
    id: "jobs",
    labelKey: "shell.nav.jobs",
    href: "/dashboard/jobs",
    icon: Briefcase,
  },
  { id: "cvs", labelKey: "shell.nav.cvs", href: "/dashboard/cv", icon: FileText },
  {
    id: "projects",
    labelKey: "shell.nav.projects",
    href: "/dashboard/projects",
    icon: FolderKanban,
  },
  {
    id: "interview-prep",
    labelKey: "shell.nav.interviewPrep",
    href: "/dashboard/interview-prep",
    icon: GraduationCap,
  },
  {
    id: "analytics",
    labelKey: "shell.nav.analytics",
    href: "/dashboard/analytics",
    icon: BarChart3,
  },
  {
    id: "rag-lab",
    labelKey: "shell.nav.ragLab",
    href: "/dashboard/rag-lab",
    icon: BookOpenCheck,
  },
];

export const SECONDARY_NAV: AppNavItem[] = [
  {
    id: "settings",
    labelKey: "shell.nav.settings",
    href: "/dashboard/settings",
    icon: Settings,
  },
];

export const SIDEBAR_COLLAPSED_KEY = "resumate.sidebar.collapsed";
export const THEME_PREFERENCE_KEY = "resumate.theme.preference";

export type ThemePreference = "light" | "dark" | "system";
