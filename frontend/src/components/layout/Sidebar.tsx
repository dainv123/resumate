"use client";

/**
 * Data sources (READ-ONLY — do not modify):
 * - usePathname() from next/navigation
 * - Nav hrefs from nav-config (legacy dashboard routes)
 */

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { ChevronsLeft, ChevronsRight, FileText } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { prefetchNavRoute } from "./prefetch-nav";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  PRIMARY_NAV,
  SECONDARY_NAV,
  type AppNavItem,
} from "./nav-config";

type SidebarProps = {
  collapsed: boolean;
  onToggleCollapsed: () => void;
  loading?: boolean;
  onNavigate?: () => void;
  className?: string;
};

function isActive(pathname: string, href: string) {
  if (href === "/dashboard") return pathname === "/dashboard";
  if (href === "/dashboard/jobs") {
    return (
      pathname === "/dashboard/jobs" ||
      pathname.startsWith("/dashboard/jobs/") ||
      pathname.startsWith("/dashboard/job-tailor")
    );
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function Sidebar({
  collapsed,
  onToggleCollapsed,
  loading = false,
  onNavigate,
  className,
}: SidebarProps) {
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const { t } = useLanguage();
  const collapseLabel = collapsed
    ? t("shell.expandSidebar")
    : t("shell.collapseSidebar");

  const renderNav = (items: AppNavItem[]) =>
    items.map((item) => {
      const active = isActive(pathname, item.href);
      const Icon = item.icon;
      const label = t(item.labelKey);
      const link = (
        <Button
          key={item.id}
          asChild
          variant={active ? "secondary" : "ghost"}
          className={cn(
            "w-full justify-start",
            collapsed && "justify-center px-0"
          )}
        >
          <Link
            href={item.href}
            prefetch
            onClick={onNavigate}
            onMouseEnter={() => prefetchNavRoute(queryClient, item.href)}
            onFocus={() => prefetchNavRoute(queryClient, item.href)}
            aria-label={label}
          >
            <Icon />
            {!collapsed ? <span>{label}</span> : null}
          </Link>
        </Button>
      );
      if (!collapsed) return link;
      return (
        <Tooltip key={item.id}>
          <TooltipTrigger asChild>{link}</TooltipTrigger>
          <TooltipContent side="right">{label}</TooltipContent>
        </Tooltip>
      );
    });

  return (
    <aside
      className={cn(
        "flex h-full flex-col border-r bg-background",
        collapsed ? "w-16" : "w-60",
        className
      )}
    >
      <div
        className={cn(
          "flex h-14 items-center border-b px-3",
          collapsed ? "justify-center" : "gap-2"
        )}
      >
        <FileText className="size-5 shrink-0" />
        {!collapsed ? (
          <span className="text-sm font-semibold">Resumate</span>
        ) : null}
      </div>

      <nav className="flex flex-1 flex-col gap-1 p-2">
        {loading ? (
          <div className="space-y-2 p-1">
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-9 w-full" />
          </div>
        ) : (
          <>
            {renderNav(PRIMARY_NAV)}
            <Separator className="my-2" />
            {renderNav(SECONDARY_NAV)}
          </>
        )}
      </nav>

      <div className="hidden border-t p-2 lg:block">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="w-full"
              onClick={onToggleCollapsed}
              aria-label={collapseLabel}
            >
              {collapsed ? <ChevronsRight /> : <ChevronsLeft />}
            </Button>
          </TooltipTrigger>
          <TooltipContent side="right">{collapseLabel}</TooltipContent>
        </Tooltip>
      </div>
    </aside>
  );
}
