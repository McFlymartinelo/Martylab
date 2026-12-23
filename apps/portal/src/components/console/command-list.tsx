import type { ConsoleCommandDefinition } from "@martylab/shared";
import { Panel } from "@/components/cockpit/panel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const SHORTCUTS = ["status", "containers", "disk", "network", "processes", "uptime"];

/** « processes [--limit N] » → « processes » : les options restent facultatives. */
function baseCommand(usage: string): string {
  return usage.replace(/\s*\[.*?\]/g, "");
}

interface CommandListProps {
  commands: ConsoleCommandDefinition[];
  disabled: boolean;
  onRun: (command: string) => void;
}

/** Sur mobile, les commandes courantes s'exécutent sans rien taper. */
export function CommandShortcuts({ commands, disabled, onRun }: CommandListProps) {
  const shortcuts = SHORTCUTS.flatMap(
    (id) => commands.find((command) => command.id === id) ?? [],
  );

  return (
    <div className="grid grid-cols-2 gap-2 lg:hidden">
      {shortcuts.map((command) => (
        <Button
          key={command.id}
          type="button"
          variant="secondary"
          className="h-12 rounded-xl font-mono"
          disabled={disabled}
          onClick={() => onRun(baseCommand(command.usage))}
        >
          {baseCommand(command.usage)}
        </Button>
      ))}
    </div>
  );
}

export function CommandList({
  commands,
  disabled,
  onRun,
  onPrefill,
}: CommandListProps & {
  /** Commande qui attend un conteneur : on prépare la saisie. */
  onPrefill: (start: string) => void;
}) {
  return (
    <Panel title="Commandes autorisées">
      <ul className="-mx-2 -my-1.5">
        {commands.map((command) => {
          const base = baseCommand(command.usage);
          const argumentAt = base.indexOf("<");
          return (
            <li key={command.id}>
              <button
                type="button"
                disabled={disabled}
                className="flex min-h-11 w-full items-center justify-between gap-3 rounded-xl px-2 py-1.5 text-left outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
                onClick={() =>
                  argumentAt === -1 ? onRun(base) : onPrefill(base.slice(0, argumentAt))
                }
              >
                <span className="min-w-0">
                  <code className="font-mono text-sm break-words">{command.usage}</code>
                  <span className="block text-sm text-muted-foreground">
                    {command.description}
                  </span>
                </span>
                {command.risk !== "read" ? <Badge variant="warn">Sensible</Badge> : null}
              </button>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}
