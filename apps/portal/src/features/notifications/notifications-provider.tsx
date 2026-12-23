import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  NotificationsContext,
  type NotificationsState,
} from "@/features/notifications/notifications-context";
import { useNotificationItems } from "@/features/notifications/use-notification-items";

const storageKey = (userId: string) => `martylab.notifications.read.v1.${userId}`;

function loadReadIds(userId: string): string[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(storageKey(userId)) ?? "[]");
    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === "string")
      : [];
  } catch {
    return [];
  }
}

/** À monter avec `key={userId}` : l'état lu est propre à chaque compte. */
export function NotificationsProvider({
  userId,
  children,
}: {
  userId: string;
  children: ReactNode;
}) {
  const { items, isLoading, settledPrefixes, emptyMessage } = useNotificationItems();
  const [readIds, setReadIds] = useState(() => loadReadIds(userId));

  useEffect(() => {
    try {
      localStorage.setItem(storageKey(userId), JSON.stringify(readIds.slice(-500)));
    } catch {
      // Sans stockage, l'état lu reste valable pour la visite en cours.
    }
  }, [readIds, userId]);

  // Une panne résolue redevient « non lue » : si elle se reproduit, on la revoit.
  const activeKey = items.map((item) => item.id).join("|");
  const settledKey = settledPrefixes.join("|");
  useEffect(() => {
    const active = new Set(activeKey.split("|"));
    const prefixes = settledKey ? settledKey.split("|") : [];
    setReadIds((current) => {
      const next = current.filter(
        (id) => active.has(id) || !prefixes.some((prefix) => id.startsWith(prefix)),
      );
      return next.length === current.length ? current : next;
    });
  }, [activeKey, settledKey]);

  const value = useMemo<NotificationsState>(() => {
    const read = new Set(readIds);
    return {
      items,
      unreadItems: items.filter((item) => !read.has(item.id)),
      isLoading,
      emptyMessage,
      isRead: (id) => read.has(id),
      toggleRead: (id) =>
        setReadIds((current) =>
          current.includes(id) ? current.filter((readId) => readId !== id) : [...current, id],
        ),
      markRead: (id) =>
        setReadIds((current) => (current.includes(id) ? current : [...current, id])),
      markAllRead: () =>
        setReadIds((current) => [...new Set([...current, ...items.map((item) => item.id)])]),
    };
  }, [items, readIds, isLoading, emptyMessage]);

  return <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>;
}
