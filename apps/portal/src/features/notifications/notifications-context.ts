import { createContext, useContext } from "react";

export type NotificationSource = "platform" | "service" | "system" | "orion" | "matchday";

export interface NotificationItem {
  id: string;
  source: NotificationSource;
  sourceLabel: string;
  severity: string;
  title: string;
  message: string;
  /** Page où traiter l'alerte. */
  to: string;
}

export interface NotificationsState {
  items: NotificationItem[];
  unreadItems: NotificationItem[];
  isLoading: boolean;
  emptyMessage: string;
  isRead: (id: string) => boolean;
  toggleRead: (id: string) => void;
  markRead: (id: string) => void;
  markAllRead: () => void;
}

export const NotificationsContext = createContext<NotificationsState | undefined>(undefined);

export function useNotifications(): NotificationsState {
  const context = useContext(NotificationsContext);
  if (!context) {
    throw new Error("useNotifications must be used within a NotificationsProvider");
  }
  return context;
}
