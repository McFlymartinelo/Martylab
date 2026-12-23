import { useEffect, useId, useRef, type RefObject } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const buttonSize = "h-11 rounded-xl px-4 md:h-9";

/** Question posée sur place avant une action sensible. « Annuler » a le focus. */
export function InlineConfirm({
  title,
  message,
  confirmLabel,
  cancelRef,
  disabled,
  onConfirm,
  onCancel,
  className,
}: {
  title: string;
  message: string;
  confirmLabel: string;
  cancelRef?: RefObject<HTMLButtonElement | null>;
  disabled?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  className?: string;
}) {
  const id = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const ownRef = useRef<HTMLButtonElement>(null);
  const buttonRef = cancelRef ?? ownRef;

  useEffect(() => {
    buttonRef.current?.focus({ preventScroll: true });
    panelRef.current?.scrollIntoView({ block: "nearest" });
  }, [buttonRef]);

  return (
    <div
      ref={panelRef}
      role="group"
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-message`}
      className={cn(
        // Marge basse : la barre de navigation mobile ne doit pas masquer les boutons.
        "scroll-mt-24 scroll-mb-28 rounded-xl bg-background p-4 text-foreground ring-2 ring-destructive ring-inset",
        className,
      )}
      onKeyDown={(event) => {
        if (event.key === "Escape") onCancel();
      }}
    >
      <p id={`${id}-title`} className="font-semibold break-words">
        {title}
      </p>
      <p id={`${id}-message`} className="mt-0.5 text-sm text-muted-foreground">
        {message}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button
          type="button"
          className={cn(
            buttonSize,
            "bg-destructive text-destructive-foreground hover:bg-destructive/85",
          )}
          disabled={disabled}
          onClick={onConfirm}
        >
          {confirmLabel}
        </Button>
        <Button
          ref={buttonRef}
          type="button"
          variant="secondary"
          className={buttonSize}
          onClick={onCancel}
        >
          Annuler
        </Button>
      </div>
    </div>
  );
}
