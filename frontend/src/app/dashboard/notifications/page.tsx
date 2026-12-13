"use client";

import { Suspense } from "react";
import NotificationsPage from "@/components/notifications/NotificationsPage";
import { Skeleton } from "@/components/ui/skeleton";

function NotificationsFallback() {
  return (
    <div className="mx-auto w-full max-w-[800px] space-y-4" aria-busy="true">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-16 w-full" />
      <Skeleton className="h-16 w-full" />
    </div>
  );
}

export default function NotificationsRoutePage() {
  return (
    <Suspense fallback={<NotificationsFallback />}>
      <NotificationsPage />
    </Suspense>
  );
}
