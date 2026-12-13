"use client";

import { useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { getToken } from "@/lib/auth";
import type { InAppNotification } from "@/lib/in-app-notifications";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001";

export const IN_APP_NOTIFICATIONS_KEY = ["in-app-notifications"] as const;
export const IN_APP_UNREAD_KEY = ["in-app-notifications", "unread"] as const;

type SocketLike = {
  on: (event: string, cb: (payload: InAppNotification) => void) => void;
  disconnect: () => void;
};

export function useNotificationSocket() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const socketRef = useRef<SocketLike | null>(null);

  useEffect(() => {
    if (!user) {
      socketRef.current?.disconnect();
      socketRef.current = null;
      return;
    }

    const token = getToken();
    if (!token) return;

    let cancelled = false;

    void import("socket.io-client").then(({ io }) => {
      if (cancelled) return;

      const socket = io(`${API_BASE_URL}/notifications`, {
        auth: { token },
        transports: ["websocket", "polling"],
        withCredentials: true,
        reconnection: true,
      });
      socketRef.current = socket;

      socket.on("notification", (payload: InAppNotification) => {
        void queryClient.invalidateQueries({
          queryKey: [...IN_APP_NOTIFICATIONS_KEY],
        });
        void queryClient.invalidateQueries({
          queryKey: [...IN_APP_UNREAD_KEY],
        });
        if (payload?.title) {
          toast(payload.title, {
            description: payload.body,
          });
        }
      });
    });

    return () => {
      cancelled = true;
      socketRef.current?.disconnect();
      socketRef.current = null;
    };
  }, [user, queryClient]);
}
