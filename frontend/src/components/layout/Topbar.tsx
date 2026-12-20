"use client";

/**
 * Data sources (READ-ONLY — do not modify):
 * - useAuth() → user, logout — frontend/src/contexts/AuthContext.tsx
 * - useTheme() → theme, setTheme — frontend/src/contexts/ThemeContext.tsx
 * - usePathname() — next/navigation
 */

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, Search } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTheme } from "@/contexts/ThemeContext";
import { Button } from "@/components/ui/Button";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import NotificationBell from "@/components/notifications/NotificationBell";
import QuickAddMenu from "./QuickAddMenu";
import {
  PRIMARY_NAV,
  SECONDARY_NAV,
  THEME_PREFERENCE_KEY,
  type ThemePreference,
} from "./nav-config";

export { THEME_PREFERENCE_KEY };
export type { ThemePreference };

type TopbarProps = {
  onOpenMobileNav: () => void;
  onOpenCommandPalette: () => void;
};

function sectionLabelKey(pathname: string): string | null {
  if (pathname.startsWith("/dashboard/job-tailor")) {
    return "shell.nav.jobs";
  }
  if (pathname.startsWith("/dashboard/interview-prep")) {
    return "shell.breadcrumb.interviewPrep";
  }
  if (pathname.startsWith("/dashboard/notifications")) {
    return "shell.notifications.pageTitle";
  }
  const all = [...PRIMARY_NAV, ...SECONDARY_NAV];
  const match = all.find((item) => {
    if (item.href === "/dashboard") return pathname === "/dashboard";
    if (item.href === "/dashboard/jobs") {
      return (
        pathname === "/dashboard/jobs" ||
        pathname.startsWith("/dashboard/jobs/")
      );
    }
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  });
  return match?.labelKey ?? null;
}

function sectionHref(pathname: string): string {
  if (pathname.startsWith("/dashboard/job-tailor")) return "/dashboard/jobs";
  if (pathname.startsWith("/dashboard/interview-prep"))
    return "/dashboard/interview-prep";
  if (pathname.startsWith("/dashboard/cv")) return "/dashboard/cv";
  if (pathname.startsWith("/dashboard/projects")) return "/dashboard/projects";
  if (pathname.startsWith("/dashboard/analytics")) return "/dashboard/analytics";
  if (pathname.startsWith("/dashboard/settings")) return "/dashboard/settings";
  if (pathname.startsWith("/dashboard/notifications"))
    return "/dashboard/notifications";
  if (pathname.startsWith("/dashboard/jobs")) return "/dashboard/jobs";
  const parts = pathname.split("/").filter(Boolean);
  if (parts.length >= 2) return `/${parts.slice(0, 2).join("/")}`;
  return "/dashboard";
}

function itemCrumb(
  pathname: string,
  t: (key: string) => string
): string | null {
  if (pathname.startsWith("/dashboard/job-tailor")) {
    return t("shell.breadcrumb.jobTailor");
  }
  if (/^\/dashboard\/interview-prep\/[^/]+\/?$/.test(pathname)) {
    return t("shell.breadcrumb.prepPlan");
  }
  if (/^\/dashboard\/cv\/[^/]+\/edit\/?$/.test(pathname)) {
    return t("shell.breadcrumb.cvEdit");
  }
  if (/^\/dashboard\/cv\/[^/]+\/?$/.test(pathname)) {
    return t("shell.breadcrumb.cvView");
  }
  const parts = pathname.split("/").filter(Boolean);
  if (parts.length <= 2) return null;
  const last = parts[parts.length - 1];
  if (!last) return null;
  if (last === "edit" || last === "create" || last === "compare") {
    return t(`shell.breadcrumb.${last}`);
  }
  return last.length > 12 ? `${last.slice(0, 8)}…` : last;
}

function initials(name?: string, email?: string) {
  if (name?.trim()) {
    return name
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? "")
      .join("");
  }
  return email?.[0]?.toUpperCase() ?? "?";
}

export function applyThemePreference(
  preference: ThemePreference,
  setTheme: (t: "light" | "dark") => void
) {
  localStorage.setItem(THEME_PREFERENCE_KEY, preference);
  if (preference === "system") {
    const dark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    setTheme(dark ? "dark" : "light");
    return;
  }
  setTheme(preference);
}

export default function Topbar({
  onOpenMobileNav,
  onOpenCommandPalette,
}: TopbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const { t } = useLanguage();
  const { setTheme } = useTheme();
  const sectionKey = sectionLabelKey(pathname);
  const section = sectionKey ? t(sectionKey) : null;
  const item = itemCrumb(pathname, t);

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b bg-background px-4">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="lg:hidden"
        aria-label={t("shell.openMenu")}
        onClick={onOpenMobileNav}
      >
        <Menu />
      </Button>

      <Breadcrumb className="min-w-0 flex-1">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/dashboard">{t("shell.home")}</BreadcrumbLink>
          </BreadcrumbItem>
          {section && (
            <>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                {item ? (
                  <BreadcrumbLink href={sectionHref(pathname)}>
                    {section}
                  </BreadcrumbLink>
                ) : (
                  <BreadcrumbPage>{section}</BreadcrumbPage>
                )}
              </BreadcrumbItem>
            </>
          )}
          {item && (
            <>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>{item}</BreadcrumbPage>
              </BreadcrumbItem>
            </>
          )}
        </BreadcrumbList>
      </Breadcrumb>

      <div className="flex items-center gap-1">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={t("shell.openCommandPalette")}
              onClick={onOpenCommandPalette}
            >
              <Search />
            </Button>
          </TooltipTrigger>
          <TooltipContent>{t("shell.openCommandPalette")}</TooltipContent>
        </Tooltip>

        {user ? <NotificationBell /> : null}
        <QuickAddMenu />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="rounded-full"
              aria-label={t("shell.profile")}
            >
              <Avatar>
                {user?.avatar ? (
                  <AvatarImage src={user.avatar} alt={user.name} />
                ) : null}
                <AvatarFallback>
                  {initials(user?.name, user?.email)}
                </AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuLabel className="truncate">
              {user?.name || user?.email || t("shell.account")}
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/dashboard/settings">{t("shell.nav.settings")}</Link>
            </DropdownMenuItem>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>{t("shell.theme")}</DropdownMenuSubTrigger>
              <DropdownMenuSubContent>
                <DropdownMenuItem
                  onSelect={() => applyThemePreference("light", setTheme)}
                >
                  {t("shell.themeLight")}
                </DropdownMenuItem>
                <DropdownMenuItem
                  onSelect={() => applyThemePreference("dark", setTheme)}
                >
                  {t("shell.themeDark")}
                </DropdownMenuItem>
                <DropdownMenuItem
                  onSelect={() => applyThemePreference("system", setTheme)}
                >
                  {t("shell.themeSystem")}
                </DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onSelect={() => {
                logout();
                toast(t("shell.signedOut"));
                router.push("/auth/login");
              }}
            >
              {t("shell.signOut")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
