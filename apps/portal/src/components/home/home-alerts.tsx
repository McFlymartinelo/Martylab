import { Link } from "react-router-dom";
import { Bell, Lightbulb, Package, Server, X, type LucideIcon } from "lucide-react";
import {
  useNotifications,
  type NotificationSource,
} from "@/features/notifications/notifications-context";
import { Button } from "@/components/ui/button";

const MAX_VISIBLE = 2;

const sourceIcon: Record<NotificationSource, LucideIcon> = {
  platform: Server,
  service: Package,
  system: Server,
  orion: Lightbulb,
  matchday: Bell,
};

/** Ce qu'il y a à traiter, critique d'abord. Rien ne s'affiche si tout va bien. */
export function HomeAlerts() {
  const { unreadItems, markRead } = useNotifications();

  // Les pronostics à faire sont déjà sur la tuile Matchday.
  const alerts = unreadItems
    .filter(
      (item) =>
        item.source !== "matchday" &&
        (item.severity === "critical" || item.severity === "warning"),
    )
    .sort((a, b) => Number(b.severity === "critical") - Number(a.severity === "critical"));

  if (alerts.length === 0) {
    return null;
  }

  const hiddenCount = alerts.length - MAX_VISIBLE;

  return (
    <section aria-label="À traiter" className="space-y-2">
      {alerts.slice(0, MAX_VISIBLE).map((item) => {
        const Icon = sourceIcon[item.source];
        return (
          <div key={item.id} className="flex items-center gap-3 rounded-2xl bg-card py-2 pr-2 pl-3.5">
            <span
              className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-destructive text-destructive-foreground"
              aria-hidden="true"
            >
              <Icon className="size-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{item.title}</p>
              <p className="truncate text-sm text-muted-foreground">{item.message}</p>
            </div>
            <Button
              className="h-11 rounded-xl px-4 md:h-10"
              render={<Link to={item.to} aria-label={`Voir : ${item.title}`} />}
            >
              Voir
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="-ml-2 size-11 rounded-xl text-muted-foreground md:size-10"
              aria-label={`Masquer : ${item.title}`}
              onClick={() => markRead(item.id)}
            >
              <X aria-hidden="true" />
            </Button>
          </div>
        );
      })}
      {hiddenCount > 0 ? (
        <p className="px-1 text-sm text-muted-foreground">
          {hiddenCount === 1 ? "1 autre alerte" : `${hiddenCount} autres alertes`} dans les
          notifications.
        </p>
      ) : null}
    </section>
  );
}
