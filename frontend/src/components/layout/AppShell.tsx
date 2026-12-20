"use client";

/**
 * Data sources (READ-ONLY — do not modify):
 * - useAuth() → user, loading — frontend/src/contexts/AuthContext.tsx
 * - useTheme() → setTheme — frontend/src/contexts/ThemeContext.tsx
 */

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTheme } from "@/contexts/ThemeContext";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { TooltipProvider } from "@/components/ui/tooltip";
import CommandPalette from "@/components/command/CommandPalette";
import Sidebar from "./Sidebar";
import Topbar, { applyThemePreference } from "./Topbar";
import {
  applyDensity,
  parseDensity,
  DENSITY_KEY,
} from "@/components/settings/settings-derive";
import {
  SIDEBAR_COLLAPSED_KEY,
  THEME_PREFERENCE_KEY,
  type ThemePreference,
} from "./nav-config";
import { prefetchAllNavRoutes } from "./prefetch-nav";

type AppShellProps = {
  children: React.ReactNode;
};

export default function AppShell({ children }: AppShellProps) {
  const { user, loading } = useAuth();
  const { t } = useLanguage();
  const { setTheme } = useTheme();
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const isRagLab = pathname === "/dashboard/rag-lab";
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [shellError, setShellError] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(SIDEBAR_COLLAPSED_KEY);
      setCollapsed(raw === "1");
      const pref = localStorage.getItem(
        THEME_PREFERENCE_KEY
      ) as ThemePreference | null;
      if (pref === "light" || pref === "dark" || pref === "system") {
        applyThemePreference(pref, setTheme);
      }
      applyDensity(parseDensity(localStorage.getItem(DENSITY_KEY)));
    } catch {
      setShellError(true);
    }
  }, [setTheme]);

  useEffect(() => {
    if (!loading && !user && !isRagLab) {
      router.push("/auth/login");
    }
  }, [user, loading, isRagLab, router]);

  useEffect(() => {
    if (loading || !user) return;
    const id = window.setTimeout(() => prefetchAllNavRoutes(queryClient), 400);
    return () => window.clearTimeout(id);
  }, [loading, user, queryClient]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    const pref = localStorage.getItem(THEME_PREFERENCE_KEY);
    if (pref !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => applyThemePreference("system", setTheme);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [setTheme]);

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem(SIDEBAR_COLLAPSED_KEY, next ? "1" : "0");
      return next;
    });
  };

  if (!loading && !user && !isRagLab) {
    return null;
  }

  return (
    <TooltipProvider delayDuration={200}>
      <div className="flex min-h-screen bg-background">
        <div className="hidden lg:fixed lg:inset-y-0 lg:z-40 lg:flex">
          <Sidebar
            collapsed={collapsed}
            onToggleCollapsed={toggleCollapsed}
            loading={loading}
          />
        </div>

        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetContent side="left" className="w-60 p-0">
            <Sidebar
              collapsed={false}
              onToggleCollapsed={() => undefined}
              loading={loading}
              onNavigate={() => setMobileOpen(false)}
              className="border-0"
            />
          </SheetContent>
        </Sheet>

        <div
          className={cn(
            "flex min-h-screen flex-1 flex-col",
            collapsed ? "lg:pl-16" : "lg:pl-60"
          )}
        >
          <Topbar
            onOpenMobileNav={() => setMobileOpen(true)}
            onOpenCommandPalette={() => setCommandOpen(true)}
          />

          <main className="flex-1 p-4 md:p-6 lg:p-8">
            <div
              className={cn(
                "mx-auto w-full space-y-6",
                isRagLab ? "max-w-[1440px]" : "max-w-6xl"
              )}
            >
              {shellError ? (
                <Card>
                  <CardHeader>
                    <CardTitle>{t("shell.errorTitle")}</CardTitle>
                    <CardDescription>{t("shell.errorBody")}</CardDescription>
                  </CardHeader>
                  <CardFooter>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => window.location.reload()}
                    >
                      {t("shell.retry")}
                    </Button>
                  </CardFooter>
                </Card>
              ) : null}
              {children}
            </div>
          </main>
        </div>

        <CommandPalette open={commandOpen} onOpenChange={setCommandOpen} />
      </div>
    </TooltipProvider>
  );
}
