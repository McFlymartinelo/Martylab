import { useRef } from "react";
import { Ellipsis, FileText, Package, Play, RotateCcw, Square, type LucideIcon } from "lucide-react";
import type { DockerContainerAction, DockerContainerSummary } from "@martylab/shared";
import { InlineConfirm } from "@/components/cockpit/inline-confirm";
import { UniverseIcon } from "@/components/layout/universe-icon";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  actionConsequence,
  containerActions,
  containerIssue,
  containerStateLabel,
  formatRunningSince,
  isPlatformContainer,
} from "@/lib/docker-state";
import { cn } from "@/lib/utils";

const actionMeta: Record<
  DockerContainerAction,
  { label: string; pending: string; icon: LucideIcon }
> = {
  start: { label: "Démarrer", pending: "Démarrage…", icon: Play },
  restart: { label: "Redémarrer", pending: "Redémarrage…", icon: RotateCcw },
  stop: { label: "Arrêter", pending: "Arrêt…", icon: Square },
};

const buttonSize = "h-11 rounded-xl px-4 md:h-9";

export interface ServiceRowProps {
  container: DockerContainerSummary;
  canManage: boolean;
  /** Une action est en cours sur un service, celui-ci ou un autre. */
  busy: boolean;
  pendingAction: DockerContainerAction | null;
  confirming: DockerContainerAction | null;
  onRequest: (action: DockerContainerAction) => void;
  onConfirm: (action: DockerContainerAction) => void;
  onCancel: () => void;
  onShowLogs: () => void;
}

export function ServiceRow({
  container,
  canManage,
  busy,
  pendingAction,
  confirming,
  onRequest,
  onConfirm,
  onCancel,
  onShowLogs,
}: ServiceRowProps) {
  const menuRef = useRef<HTMLButtonElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const issue = containerIssue(container);
  const actions = containerActions(container.state);
  // Le service a pu changer d'état pendant que la question était affichée.
  const question = confirming && actions.includes(confirming) ? confirming : null;
  const mainAction = issue ? actions[0] : undefined;

  let status = issue?.summary;
  if (pendingAction) {
    status = actionMeta[pendingAction].pending;
  } else if (container.status.includes("(health: starting)")) {
    status = "Démarrage en cours";
  } else if (!issue) {
    status = formatRunningSince(container.status) ?? containerStateLabel(container.state);
  }

  function cancel() {
    onCancel();
    menuRef.current?.focus();
  }

  return (
    <li className="py-2">
      <div className="flex min-h-11 items-center gap-3">
        <UniverseIcon
          icon={Package}
          tone={isPlatformContainer(container.name) ? "neutral" : "server"}
          className={cn(
            "size-8 rounded-lg [&_svg]:size-4",
            issue && "bg-destructive text-destructive-foreground",
          )}
        />
        <div className="min-w-0 flex-1">
          <p className="font-medium break-words">{container.name}</p>
          <p
            className={cn(
              "text-sm first-letter:uppercase",
              issue && !pendingAction ? "text-destructive" : "text-muted-foreground",
            )}
            aria-live="polite"
          >
            {status}
          </p>
        </div>

        {canManage ? (
          <>
            {mainAction ? (
              <Button
                type="button"
                className={buttonSize}
                disabled={busy}
                aria-label={`${actionMeta[mainAction].label} ${container.name}`}
                onClick={() => onRequest(mainAction)}
              >
                {actionMeta[mainAction].label}
              </Button>
            ) : null}
            <DropdownMenu>
              <DropdownMenuTrigger
                ref={menuRef}
                render={
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-11 rounded-xl md:size-9"
                    aria-label={`Actions pour ${container.name}`}
                  />
                }
              >
                <Ellipsis aria-hidden="true" />
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="w-48 rounded-xl"
                finalFocus={() => cancelRef.current ?? true}
              >
                <DropdownMenuItem className="min-h-11 px-3 md:min-h-9" onClick={onShowLogs}>
                  <FileText aria-hidden="true" />
                  Voir les logs
                </DropdownMenuItem>
                {actions.map((action) => {
                  const { icon: Icon, label } = actionMeta[action];
                  return (
                    <DropdownMenuItem
                      key={action}
                      className="min-h-11 px-3 md:min-h-9"
                      variant={action === "stop" ? "destructive" : "default"}
                      disabled={busy}
                      onClick={() => onRequest(action)}
                    >
                      <Icon aria-hidden="true" />
                      {label}
                    </DropdownMenuItem>
                  );
                })}
              </DropdownMenuContent>
            </DropdownMenu>
          </>
        ) : null}
      </div>

      {question ? (
        <InlineConfirm
          className="mt-2"
          title={`${actionMeta[question].label} ${container.name} ?`}
          message={actionConsequence(container.name, question)}
          confirmLabel={actionMeta[question].label}
          cancelRef={cancelRef}
          disabled={busy}
          onConfirm={() => {
            onConfirm(question);
            menuRef.current?.focus();
          }}
          onCancel={cancel}
        />
      ) : null}
    </li>
  );
}
