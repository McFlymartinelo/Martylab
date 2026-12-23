import type { DockerContainerSummary } from "@martylab/shared";
import { useDockerContainerLogsQuery } from "@/features/docker/use-docker-actions";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogPopup,
  DialogTitle,
} from "@/components/ui/dialog";

/** Les lignes récentes sont en bas : on y va dès l'affichage. */
function scrollToEnd(element: HTMLPreElement | null) {
  element?.parentElement?.scrollTo({ top: element.scrollHeight });
}

export function LogsDialog({
  container,
  onClose,
}: {
  container: DockerContainerSummary | null;
  onClose: () => void;
}) {
  const logsQuery = useDockerContainerLogsQuery(container?.id ?? null, container !== null);

  return (
    <Dialog
      open={container !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogBackdrop />
      <DialogPopup className="w-[min(52rem,calc(100vw-2rem))] rounded-2xl">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <DialogTitle className="truncate">Logs de {container?.name}</DialogTitle>
            <p className="truncate font-mono text-xs text-muted-foreground">
              {container?.image} · {container?.id.slice(0, 12)}
            </p>
          </div>
          <DialogClose
            render={
              <Button type="button" variant="secondary" className="h-11 rounded-xl px-4 md:h-9" />
            }
          >
            Fermer
          </DialogClose>
        </div>

        <div className="mt-3 max-h-[60svh] overflow-auto rounded-xl bg-card p-3">
          {logsQuery.isLoading ? (
            <p className="text-sm text-muted-foreground">Chargement des logs…</p>
          ) : logsQuery.isError ? (
            <p className="text-sm text-destructive" role="alert">
              Impossible de charger les logs de ce service.
            </p>
          ) : (
            <pre
              ref={scrollToEnd}
              className="font-mono text-xs break-words whitespace-pre-wrap text-foreground"
            >
              {logsQuery.data?.logs || "Aucun log pour le moment."}
            </pre>
          )}
        </div>
        <p className="mt-2 text-sm text-muted-foreground">100 dernières lignes.</p>
      </DialogPopup>
    </Dialog>
  );
}
