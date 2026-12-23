import { useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { LogOut, X } from "lucide-react";
import { useAuthQuery } from "@/features/auth/use-auth-query";
import { useLogoutMutation } from "@/features/auth/use-logout-mutation";
import { UniverseIcon } from "@/components/layout/universe-icon";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogPopup,
  DialogTitle,
} from "@/components/ui/dialog";
import { canAccessNavItem } from "@/lib/nav-access";
import { mobileMenuIcon as MenuIcon, mobileTabs, navItems } from "@/lib/nav-items";
import { cn } from "@/lib/utils";

const tabClass =
  "flex min-h-14 flex-col items-center justify-center gap-1 text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset";

export function MobileNav() {
  const { pathname } = useLocation();
  const role = useAuthQuery().data?.user?.role;
  const logoutMutation = useLogoutMutation();
  const [menuOpen, setMenuOpen] = useState(false);

  const activeTab = mobileTabs.find((tab) => tab.paths.includes(pathname));
  const menuItems = navItems.filter(
    (item) =>
      canAccessNavItem(role, item) && !mobileTabs.some((tab) => tab.to === item.to),
  );

  return (
    <>
      <nav
        aria-label="Navigation mobile"
        className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background md:hidden"
      >
        <div className="grid grid-cols-5">
          {mobileTabs.map((tab) => {
            const active = tab === activeTab;
            return (
              <Link
                key={tab.to}
                to={tab.to}
                aria-current={active ? "page" : undefined}
                className={cn(tabClass, active ? "font-semibold" : "text-muted-foreground")}
              >
                <tab.icon className="size-5.5" aria-hidden="true" />
                {tab.label}
              </Link>
            );
          })}
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-haspopup="dialog"
            aria-expanded={menuOpen}
            className={cn(tabClass, activeTab ? "text-muted-foreground" : "font-semibold")}
          >
            <MenuIcon className="size-5.5" aria-hidden="true" />
            Menu
          </button>
        </div>
      </nav>

      <Dialog open={menuOpen} onOpenChange={setMenuOpen}>
        <DialogBackdrop />
        <DialogPopup className="top-auto right-0 bottom-0 left-0 max-h-[88svh] w-full max-w-none translate-x-0 translate-y-0 overflow-y-auto rounded-t-3xl rounded-b-none border-x-0 border-b-0 bg-background pb-[calc(1rem+env(safe-area-inset-bottom))] data-open:slide-in-from-bottom data-closed:slide-out-to-bottom">
          <div className="flex items-center justify-between gap-2">
            <DialogTitle className="text-2xl font-semibold">Menu</DialogTitle>
            <DialogClose
              className="inline-flex size-11 items-center justify-center rounded-xl text-muted-foreground outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
              aria-label="Fermer le menu"
            >
              <X className="size-5" aria-hidden="true" />
            </DialogClose>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2.5">
            {menuItems.map((item) => (
              <NavLink
                key={item.id}
                to={item.to}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  cn(
                    "flex min-h-14 items-center gap-3 rounded-2xl bg-card px-3.5 text-sm font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    isActive && "ring-2 ring-foreground",
                  )
                }
              >
                <UniverseIcon icon={item.icon} tone={item.tone} className="size-7 rounded-lg" />
                <span className="min-w-0 truncate">{item.label}</span>
              </NavLink>
            ))}
          </div>

          <Button
            type="button"
            variant="ghost"
            className="mt-3 h-12 w-full justify-start gap-3 px-3.5 text-destructive hover:bg-destructive/10 hover:text-destructive"
            disabled={logoutMutation.isPending}
            onClick={() => {
              setMenuOpen(false);
              logoutMutation.mutate();
            }}
          >
            <LogOut className="size-5" aria-hidden="true" />
            Se déconnecter
          </Button>
        </DialogPopup>
      </Dialog>
    </>
  );
}
