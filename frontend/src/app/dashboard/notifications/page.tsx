"use client";

import { Suspense } from "react";
import NotificationsPage from "@/components/notifications/NotificationsPage";
import { Card, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

function NotificationsFallback() {
  return (
    <div className="space-y-4" aria-busy="true">
      <div className="space-y-1">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-32" />
      </div>
      <Skeleton className="h-8 w-64" />
      {Array.from({ length: 3 }).map((_, i) => (
        <Card key={i}>
          <CardHeader className="p-4">
            <Skeleton className="h-12 w-full" />
          </CardHeader>
        </Card>
      ))}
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
