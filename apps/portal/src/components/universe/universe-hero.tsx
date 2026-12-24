import type { ReactNode } from "react";
import { universeClass, type UniverseTone } from "@/lib/universes";
import { cn } from "@/lib/utils";

/** Grande image d'un univers ; sa couleur reste visible si l'image manque. */
export function UniverseHero({
  tone,
  image,
  children,
}: {
  tone: UniverseTone;
  image: ReactNode;
  children: ReactNode;
}) {
  return (
    <section
      className={cn(
        "relative flex min-h-56 items-end overflow-hidden rounded-2xl p-4.5 text-white md:min-h-80 md:p-7",
        universeClass[tone],
      )}
    >
      {image}
      <span
        className="absolute inset-0 bg-linear-to-t from-black/90 via-black/60 to-black/5"
        aria-hidden="true"
      />
      <div className="relative w-full min-w-0">{children}</div>
    </section>
  );
}
