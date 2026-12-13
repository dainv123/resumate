import api from "./api";

export type InAppNotificationType =
  | "application_tracked"
  | "application_stage_changed";

export type InAppNotificationStatus = "all" | "unread" | "read";

export type InAppNotification = {
  id: string;
  type: InAppNotificationType;
  title: string;
  body: string;
  href: string | null;
  readAt: string | null;
  meta: {
    jobApplicationId?: string;
    jobDescriptionId?: string | null;
    stage?: string;
  } | null;
  createdAt: string;
  updatedAt: string;
};

export const inAppNotificationsApi = {
  list: async (
    limit = 30,
    status: InAppNotificationStatus = "all"
  ): Promise<InAppNotification[]> => {
    const response = await api.get("/in-app-notifications", {
      params: { limit, status },
    });
    return response.data;
  },

  unreadCount: async (): Promise<number> => {
    const response = await api.get("/in-app-notifications/unread-count");
    return response.data.count as number;
  },

  markRead: async (id: string): Promise<InAppNotification> => {
    const response = await api.patch(`/in-app-notifications/${id}/read`);
    return response.data;
  },

  markUnread: async (id: string): Promise<InAppNotification> => {
    const response = await api.patch(`/in-app-notifications/${id}/unread`);
    return response.data;
  },

  markAllRead: async (): Promise<{ updated: number }> => {
    const response = await api.post("/in-app-notifications/read-all");
    return response.data;
  },
};
