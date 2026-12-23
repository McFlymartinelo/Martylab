import type { ComponentProps } from "react";
import { TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

/** Onglets d'une page : la barre défile au lieu d'élargir l'écran sur mobile. */
export function PageTabsList({ className, ...props }: ComponentProps<typeof TabsList>) {
  return (
    <TabsList
      className={cn(
        "w-full max-w-full min-w-0 justify-start gap-1 overflow-x-auto overflow-y-hidden bg-transparent p-0 [scrollbar-width:none] group-data-horizontal/tabs:h-11 md:group-data-horizontal/tabs:h-9",
        className,
      )}
      {...props}
    />
  );
}

export function PageTab({ className, ...props }: ComponentProps<typeof TabsTrigger>) {
  return (
    <TabsTrigger
      className={cn(
        "h-full flex-none rounded-xl px-3.5 after:hidden focus-visible:ring-inset data-active:bg-card group-data-[variant=default]/tabs-list:data-active:shadow-none dark:data-active:border-transparent dark:data-active:bg-card",
        className,
      )}
      {...props}
    />
  );
}
