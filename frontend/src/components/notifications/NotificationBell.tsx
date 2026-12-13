"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/Button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  inAppNotificationsApi,
  type InAppNotification,
} from "@/lib/in-app-notifications";
import {
  IN_APP_NOTIFICATIONS_KEY,
  IN_APP_UNREAD_KEY,
  useNotificationSocket,
} from "@/hooks/useNotificationSocket";
import { cn } from "@/lib/utils";

function relativeTime(
  iso: string,
  justNow: string
): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return justNow;
  if (mins < 60) return `${mins}m`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  return `${days}d`;
}

function itemLabel(
  n: InAppNotification,
  t: (key: string, vars?: Record<string, string | number>) => string
): { title: string; body: string } {
  const typeKey = `shell.notifications.types.${n.type}`;
  const localized = t(typeKey, {
    title: n.meta?.stage ? String(n.meta.stage) : "",
    stage: n.meta?.stage ?? "",
  });
  if (localized && localized !== typeKey) {
    return { title: localized, body: n.body };
  }
  return { title: n.title, body: n.body };
}

export default function NotificationBell() {
  const { t } = useLanguage();
  const router = useRouter();
  const queryClient = useQueryClient();
  useNotificationSocket();

  const { data: items = [] } = useQuery({
    queryKey: [...IN_APP_NOTIFICATIONS_KEY, "list"],
    queryFn: () => inAppNotificationsApi.list(30),
    staleTime: 30_000,
  });

  const { data: unread = 0 } = useQuery({
    queryKey: [...IN_APP_UNREAD_KEY],
    queryFn: () => inAppNotificationsApi.unreadCount(),
    staleTime: 15_000,
  });

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: [...IN_APP_NOTIFICATIONS_KEY] });
    void queryClient.invalidateQueries({ queryKey: [...IN_APP_UNREAD_KEY] });
  };

  const markRead = useMutation({
    mutationFn: (id: string) => inAppNotificationsApi.markRead(id),
    onSuccess: invalidate,
  });

  const markAll = useMutation({
    mutationFn: () => inAppNotificationsApi.markAllRead(),
    onSuccess: invalidate,
  });

  const badge = unread > 99 ? "99+" : unread > 0 ? String(unread) : null;

  const onOpenItem = (n: InAppNotification) => {
    if (!n.readAt) markRead.mutate(n.id);
    router.push(n.href || "/dashboard/jobs");
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="relative"
          aria-label={t("shell.notifications.aria")}
        >
          <Bell />
          {badge ? (
            <span
              className="absolute -right-1 -top-1 flex size-4 items-center justify-center rounded-full bg-destructive text-[10px] font-medium text-destructive-foreground"
              aria-hidden
            >
              {badge}
            </span>
          ) : null}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuLabel className="flex items-center justify-between gap-2">
          <span>{t("shell.notifications.aria")}</span>
          {unread > 0 ? (
            <button
              type="button"
              className="text-caption font-normal text-muted-foreground hover:text-foreground"
              onClick={(e) => {
                e.preventDefault();
                markAll.mutate();
              }}
            >
              {t("shell.notifications.markAll")}
            </button>
          ) : null}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {items.length === 0 ? (
          <p className="px-2 py-6 text-center text-body-sm text-muted-foreground">
            {t("shell.notifications.empty")}
          </p>
        ) : (
          items.slice(0, 8).map((n) => {
            const label = itemLabel(n, t);
            const unread = !n.readAt;
            return (
              <DropdownMenuItem
                key={n.id}
                className={cn(
                  "flex cursor-pointer items-start gap-2 py-2",
                  unread ? "bg-accent/50" : "opacity-70"
                )}
                onSelect={() => onOpenItem(n)}
              >
                <span
                  className={cn(
                    "mt-1.5 size-1.5 shrink-0 rounded-full",
                    unread ? "bg-primary" : "bg-transparent"
                  )}
                  aria-hidden
                />
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex w-full items-start justify-between gap-2">
                    <span
                      className={cn(
                        "text-sm",
                        unread
                          ? "font-semibold text-foreground"
                          : "font-normal text-muted-foreground"
                      )}
                    >
                      {label.title}
                    </span>
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {relativeTime(
                        n.createdAt,
                        t("shell.notifications.justNow")
                      )}
                    </span>
                  </div>
                  <span
                    className={cn(
                      "line-clamp-2 text-xs",
                      unread
                        ? "text-muted-foreground"
                        : "text-muted-foreground/80"
                    )}
                  >
                    {label.body}
                  </span>
                </div>
              </DropdownMenuItem>
            );
          })
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/dashboard/notifications" className="justify-center">
            {t("shell.notifications.viewAll")}
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
