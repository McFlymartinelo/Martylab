import { NavLink } from "react-router-dom";
import { useAuthQuery } from "@/features/auth/use-auth-query";
import { canAccessNavItem } from "@/lib/nav-access";
import { navGroups, navItems } from "@/lib/nav-items";
import { cn } from "@/lib/utils";
import { BrandMark } from "@/components/layout/brand-mark";
import { UniverseIcon } from "@/components/layout/universe-icon";
import { UserMenu } from "@/components/layout/user-menu";

export function Sidebar() {
  const user = useAuthQuery().data?.user;
  const visibleItems = navItems.filter((item) => canAccessNavItem(user?.role, item));

  return (
    <aside className="sticky top-0 hidden h-svh w-56 shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground md:flex">
      <NavLink
        to="/"
        className="mx-3 mt-4 mb-2 flex items-center gap-2.5 rounded-lg px-2 py-1.5 outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <BrandMark className="size-6 shrink-0" />
        <span className="text-lg font-bold tracking-tight">Martylab</span>
      </NavLink>

      <nav aria-label="Navigation principale" className="flex-1 overflow-y-auto px-3 pb-3">
        {navGroups.map((group) => {
          const items = visibleItems.filter((item) => item.group === group.id);
          if (items.length === 0) return null;

          return (
            <div key={group.id} role="group" aria-label={group.label}>
              {group.hideLabel ? null : (
                <p className="px-2 pt-4 pb-1 text-xs text-muted-foreground" aria-hidden="true">
                  {group.label}
                </p>
              )}
              <div className="space-y-0.5">
                {items.map((item) => (
                  <NavLink
                    key={item.id}
                    to={item.to}
                    end={item.to === "/"}
                    className={({ isActive }) =>
                      cn(
                        "flex min-h-9 items-center gap-2.5 rounded-lg px-2 text-sm transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        isActive
                          ? "bg-sidebar-accent font-semibold"
                          : "hover:bg-sidebar-accent/60",
                      )
                    }
                  >
                    <UniverseIcon icon={item.icon} tone={item.tone} />
                    <span className="min-w-0 truncate">{item.label}</span>
                  </NavLink>
                ))}
              </div>
            </div>
          );
        })}
      </nav>

      {user ? (
        <div className="border-t border-sidebar-border p-3">
          <UserMenu user={user} />
        </div>
      ) : null}
    </aside>
  );
}
