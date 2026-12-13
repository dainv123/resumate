"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, CheckCheck } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
    router.replace(
      q ? `/dashboard/notifications?${q}` : "/dashboard/notifications"
    );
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
    void queryClient.invalidateQueries({
      queryKey: [...IN_APP_NOTIFICATIONS_KEY],
    });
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
  const mutating =
    markRead.isPending || markUnread.isPending || markAll.isPending;

  const emptyCopy = useMemo(() => {
    if (tab === "unread") return t("shell.notifications.emptyUnread");
    if (tab === "read") return t("shell.notifications.emptyRead");
    return t("shell.notifications.empty");
  }, [tab, t]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            {t("shell.notifications.pageTitle")}
          </h1>
          <p className="text-sm text-muted-foreground">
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
            <CheckCheck />
            {t("shell.notifications.markAll")}
          </Button>
        ) : null}
      </div>

      <Tabs
        value={tab}
        onValueChange={(v) => setTab(v as InAppNotificationStatus)}
        className="w-full"
      >
        <TabsList
          aria-label={t("shell.notifications.tabsLabel")}
          className="h-8"
        >
          {NOTIFICATION_TABS.map((id) => (
            <TabsTrigger key={id} value={id} className="px-3">
              {t(`shell.notifications.tabs.${id}`)}
              {id === "unread" && unread > 0 ? ` (${unread})` : null}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {isError ? (
        <Card>
          <CardContent className="flex items-center justify-between gap-3 p-4">
            <p className="text-sm">{t("shell.notifications.error")}</p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void refetch()}
            >
              {t("shell.retry")}
            </Button>
          </CardContent>
        </Card>
      ) : null}

      {isLoading ? (
        <div className="space-y-3" aria-busy="true">
          {Array.from({ length: 5 }).map((_, i) => (
            <Card key={i}>
              <CardHeader className="p-4">
                <Skeleton className="h-12 w-full" />
              </CardHeader>
            </Card>
          ))}
        </div>
      ) : items.length === 0 ? (
        <Card className="mx-auto max-w-lg">
          <CardHeader className="items-center text-center">
            <Bell className="mb-2 size-10 text-muted-foreground" aria-hidden />
            <CardTitle className="text-base">{emptyCopy}</CardTitle>
            <CardDescription>
              {t("shell.notifications.pageSubtitle", { count: unread })}
            </CardDescription>
          </CardHeader>
        </Card>
      ) : (
        <Card>
          <ul className="divide-y divide-border">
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
                          className="size-1.5 shrink-0 rounded-full bg-foreground"
                          aria-hidden
                        />
                      ) : null}
                      <p className="truncate text-sm font-medium">
                        {itemTitle(n, t)}
                      </p>
                      <span className="shrink-0 text-xs text-muted-foreground">
                        {relativeTime(n.createdAt, justNow)}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">{n.body}</p>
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
        </Card>
      )}
    </div>
  );
}
