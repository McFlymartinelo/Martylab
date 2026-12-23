import { useLocation } from "react-router-dom";
import { useAuthQuery } from "@/features/auth/use-auth-query";
import { ThemeToggle } from "@/components/theme-toggle";
import { NotificationsMenu } from "@/components/layout/notifications-menu";
import { QuickSearch } from "@/components/layout/quick-search";
import { greeting, todayLabel } from "@/lib/greeting";
import { navItems } from "@/lib/nav-items";

export function Topbar() {
  const { pathname } = useLocation();
  const user = useAuthQuery().data?.user;
  const isHome = pathname === "/";
  const pageLabel =
    navItems.find(
      (item) => item.to !== "/" && (pathname === item.to || pathname.startsWith(`${item.to}/`)),
    )?.label ?? "Martylab";

  return (
    <header className="pt-safe sticky top-0 z-30 bg-background/95 backdrop-blur">
      <div className="mx-auto flex min-h-18 w-full max-w-7xl items-center gap-2 px-4 py-3 sm:px-6">
        <div className="min-w-0 flex-1">
          {isHome ? (
            <>
              <h1 className="truncate text-2xl leading-tight font-semibold md:text-3xl">
                {greeting(user?.displayName)}
              </h1>
              <p className="text-sm text-muted-foreground">{todayLabel()}</p>
            </>
          ) : (
            // Au-delà du mobile, chaque page affiche déjà son propre titre.
            <p className="truncate text-lg font-semibold tracking-tight md:hidden">{pageLabel}</p>
          )}
        </div>

        <QuickSearch className="shrink-0" />
        <ThemeToggle />
        <NotificationsMenu />
      </div>
    </header>
  );
}
