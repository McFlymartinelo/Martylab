import type { LucideIcon } from "lucide-react";
import { universeClass, type UniverseTone } from "@/lib/universes";
import { cn } from "@/lib/utils";

export function UniverseIcon({
  icon: Icon,
  tone,
  className,
}: {
  icon: LucideIcon;
  tone: UniverseTone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "flex size-6 shrink-0 items-center justify-center rounded-md [&_svg]:size-3.5",
        universeClass[tone],
        className,
      )}
      aria-hidden="true"
    >
      <Icon />
    </span>
  );
}
