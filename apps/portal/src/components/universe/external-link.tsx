import type { ComponentProps } from "react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Lien vers une application, ouvert dans un nouvel onglet. */
export function ExternalLink({ children, ...props }: ComponentProps<"a">) {
  return (
    <a target="_blank" rel="noreferrer" {...props}>
      {children}
      <span className="sr-only"> (nouvel onglet)</span>
    </a>
  );
}

export function ExternalButton({
  tone = "outline",
  className,
  ...props
}: ComponentProps<"a"> & { tone?: "outline" | "light" }) {
  return (
    <ExternalLink
      className={cn(
        buttonVariants({ variant: "outline" }),
        "h-11 rounded-xl px-4 md:h-10",
        // Posé sur une image ou une couleur d'univers : blanc dans les deux thèmes.
        tone === "light" &&
          "border-transparent bg-white text-neutral-900 hover:bg-white/90 hover:text-neutral-900 dark:border-transparent dark:bg-white dark:hover:bg-white/90",
        className,
      )}
      {...props}
    />
  );
}
