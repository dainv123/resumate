"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  inAppNotificationsApi,
  type InAppNotification,
  type InAppNotificationStatus,
} from "@/lib/in-app-notifications";
import {
  IN_APP_NOTIFICATIONS_KEY,
  IN_APP_UNREAD_KEY,
} from "@/hooks/useNotificationSocket";
import { cn } from "@/lib/utils";
import {
  NOTIFICATION_TABS,
  NOTIFICATIONS_TAB_KEY,
  notificationTypeLabelKey,
  parseNotificationsTab,
} from "./notifications-derive";

function relativeTime(iso: string, justNow: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return justNow;
  if (mins < 60) return `${mins}m`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h`;
  return `${Math.floor(hours / 24)}d`;
}

function itemTitle(
  n: InAppNotification,
  t: (key: string) => string
): string {
  const key = notificationTypeLabelKey(n.type);
  const localized = t(key);
  return localized !== key ? localized : n.title;
}

export default function NotificationsPage() {
  const { t } = useLanguage();
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const tab = parseNotificationsTab(searchParams.get(NOTIFICATIONS_TAB_KEY));

  const setTab = (next: InAppNotificationStatus) => {
    const params = new URLSearchParams(searchParams.toString());
    if (next === "all") params.delete(NOTIFICATIONS_TAB_KEY);
    else params.set(NOTIFICATIONS_TAB_KEY, next);
    const q = params.toString();
    router.replace(q ? `/dashboard/notifications?${q}` : "/dashboard/notifications");
  };

  const {
    data: items = [],
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: [...IN_APP_NOTIFICATIONS_KEY, "page", tab],
    queryFn: () => inAppNotificationsApi.list(100, tab),
    staleTime: 15_000,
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
  const markUnread = useMutation({
    mutationFn: (id: string) => inAppNotificationsApi.markUnread(id),
    onSuccess: invalidate,
  });
  const markAll = useMutation({
    mutationFn: () => inAppNotificationsApi.markAllRead(),
    onSuccess: invalidate,
  });

  const justNow = t("shell.notifications.justNow");
  const mutating = markRead.isPending || markUnread.isPending || markAll.isPending;

  const emptyCopy = useMemo(() => {
    if (tab === "unread") return t("shell.notifications.emptyUnread");
    if (tab === "read") return t("shell.notifications.emptyRead");
    return t("shell.notifications.empty");
  }, [tab, t]);

  return (
    <div className="mx-auto w-full max-w-[800px] space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-h2 text-foreground">
            {t("shell.notifications.pageTitle")}
          </h1>
          <p className="text-body-sm text-muted-foreground">
            {t("shell.notifications.pageSubtitle", { count: unread })}
          </p>
        </div>
        {unread > 0 ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={mutating}
            onClick={() => markAll.mutate()}
          >
            {t("shell.notifications.markAll")}
          </Button>
        ) : null}
      </div>

      <div
        role="tablist"
        aria-label={t("shell.notifications.tabsLabel")}
        className="flex gap-1 border-b border-border"
      >
        {NOTIFICATION_TABS.map((id) => {
          const selected = tab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={selected}
              className={cn(
                "border-b-2 px-3 py-2 text-body-sm transition-colors",
                selected
                  ? "border-foreground font-medium text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              )}
              onClick={() => setTab(id)}
            >
              {t(`shell.notifications.tabs.${id}`)}
              {id === "unread" && unread > 0 ? ` (${unread})` : null}
            </button>
          );
        })}
      </div>

      {isError ? (
        <div className="flex items-center justify-between gap-3 rounded-md border border-destructive/40 bg-card px-4 py-3">
          <p className="text-body-sm text-foreground">
            {t("shell.notifications.error")}
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void refetch()}
          >
            {t("shell.retry")}
          </Button>
        </div>
      ) : null}

      {isLoading ? (
        <div className="space-y-2" aria-busy="true">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-16 text-center">
          <Bell className="h-10 w-10 text-muted-foreground" aria-hidden />
          <p className="text-body text-foreground">{emptyCopy}</p>
        </div>
      ) : (
        <ul className="divide-y divide-border rounded-md border border-border">
          {items.map((n) => {
            const unreadItem = !n.readAt;
            return (
              <li
                key={n.id}
                className={cn(
                  "flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between",
                  unreadItem && "bg-muted/30"
                )}
              >
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex items-center gap-2">
                    {unreadItem ? (
                      <span
                        className="h-1.5 w-1.5 shrink-0 rounded-full bg-foreground"
                        aria-hidden
                      />
                    ) : null}
                    <p className="truncate text-body-sm font-medium text-foreground">
                      {itemTitle(n, t)}
                    </p>
                    <span className="shrink-0 text-caption text-muted-foreground">
                      {relativeTime(n.createdAt, justNow)}
                    </span>
                  </div>
                  <p className="text-caption text-muted-foreground">{n.body}</p>
                </div>
                <div className="flex shrink-0 flex-wrap gap-2">
                  {n.href ? (
                    <Button asChild variant="outline" size="sm">
                      <Link
                        href={n.href}
                        onClick={() => {
                          if (unreadItem) markRead.mutate(n.id);
                        }}
                      >
                        {t("shell.notifications.open")}
                      </Link>
                    </Button>
                  ) : null}
                  {unreadItem ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={mutating}
                      onClick={() => markRead.mutate(n.id)}
                    >
                      {t("shell.notifications.markRead")}
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={mutating}
                      onClick={() => markUnread.mutate(n.id)}
                    >
                      {t("shell.notifications.markUnread")}
                    </Button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
