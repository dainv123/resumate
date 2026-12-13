import type { InAppNotificationStatus } from "@/lib/in-app-notifications";

export const NOTIFICATIONS_TAB_KEY = "tab";

export const NOTIFICATION_TABS: InAppNotificationStatus[] = [
  "all",
  "unread",
  "read",
];

export function parseNotificationsTab(
  raw: string | null
): InAppNotificationStatus {
  if (raw === "unread" || raw === "read" || raw === "all") return raw;
  return "all";
}

export function notificationTypeLabelKey(type: string): string {
  return `shell.notifications.types.${type}`;
}
