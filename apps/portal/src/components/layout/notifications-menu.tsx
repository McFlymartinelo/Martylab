import { Bell, CheckCheck } from "lucide-react";
import { useNotifications } from "@/features/notifications/notifications-context";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

const severityLabel: Record<string, string> = {
  critical: "Critique",
  warning: "Attention",
  info: "Info",
};

export function NotificationsMenu() {
  const { items, unreadItems, isLoading, emptyMessage, isRead, toggleRead, markAllRead } =
    useNotifications();
  const unreadCount = unreadItems.length;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label={
              unreadCount > 0 ? `Notifications, ${unreadCount} non lue${unreadCount > 1 ? "s" : ""}` : "Notifications"
            }
            className="relative size-11 rounded-xl md:size-10"
          >
            <Bell className="size-4.5" aria-hidden="true" />
            {unreadCount > 0 ? (
              <span className="absolute -top-1 -right-1 flex size-4.5 items-center justify-center rounded-full bg-destructive text-[10px] font-semibold text-destructive-foreground">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            ) : null}
          </Button>
        }
      />
      <DropdownMenuContent align="end" className="w-80 max-w-[calc(100vw-2rem)] bg-popover p-2">
        <div className="flex items-center justify-between px-1.5 py-1">
          <span className="text-sm font-semibold">Notifications</span>
          <span className="text-xs text-muted-foreground">
            {unreadCount} non lue{unreadCount > 1 ? "s" : ""}
          </span>
        </div>
        <DropdownMenuSeparator />

        {unreadCount > 0 ? (
          <DropdownMenuItem onClick={markAllRead}>
            <CheckCheck aria-hidden="true" />
            Tout marquer comme lu
          </DropdownMenuItem>
        ) : null}

        {items.length === 0 ? (
          <p className="px-2 py-4 text-center text-sm text-muted-foreground">
            {isLoading ? "Chargement des notifications…" : emptyMessage}
          </p>
        ) : (
          <div className="max-h-72 space-y-1 overflow-y-auto">
            {items.map((item) => (
              <DropdownMenuItem
                key={item.id}
                className={cn(
                  "items-stretch rounded-lg px-3 py-2 text-sm whitespace-normal",
                  isRead(item.id) ? "opacity-70" : "bg-muted/60",
                )}
                onClick={() => toggleRead(item.id)}
              >
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="min-w-0 font-medium">{item.title}</p>
                    <Badge
                      variant={
                        item.severity === "critical"
                          ? "destructive"
                          : item.severity === "warning"
                            ? "secondary"
                            : "outline"
                      }
                    >
                      {severityLabel[item.severity] ?? item.severity}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {item.sourceLabel} · {item.message}
                  </p>
                  <span className="sr-only">
                    {isRead(item.id) ? "Marquer comme non lue" : "Marquer comme lue"}
                  </span>
                </div>
              </DropdownMenuItem>
            ))}
          </div>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
