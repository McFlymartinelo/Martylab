import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { universeClass, type UniverseTone } from "@/lib/universes";
import { cn } from "@/lib/utils";

export const tileFocus =
  "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

/** Tuile d'univers : toute la surface mène à la page. */
export function HomeTile({
  to,
  title,
  tone,
  className,
  children,
}: {
  to: string;
  title: string;
  /** Sans couleur, la tuile signale un univers indisponible. */
  tone?: UniverseTone;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Link
      to={to}
      className={cn(
        "relative flex min-h-36 flex-col overflow-hidden rounded-2xl p-4.5 transition-[filter] hover:brightness-[1.04]",
        tone ? universeClass[tone] : "bg-card text-card-foreground",
        tileFocus,
        className,
      )}
    >
      <h2 className="text-base font-semibold tracking-normal">{title}</h2>
      {children}
    </Link>
  );
}

export function TileNote({ children }: { children: ReactNode }) {
  return <p className="mt-2 text-sm text-muted-foreground">{children}</p>;
}

export function TileSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn("min-h-36 animate-pulse rounded-2xl bg-card", className)}
      aria-hidden="true"
    />
  );
}
