import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Loader2 } from "lucide-react";
import type { DockerContainerAction } from "@martylab/shared";
import { InlineConfirm } from "@/components/cockpit/inline-confirm";
import { CommandList, CommandShortcuts } from "@/components/console/command-list";
import { terminalSurface } from "@/components/console/terminal-surface";
import { Button } from "@/components/ui/button";
import {
  useConsoleCommandsQuery,
  useConsoleExecuteMutation,
} from "@/features/console/use-console-query";
import { useDockerContainersQuery } from "@/features/docker/use-docker-query";
import { ApiClientError } from "@/lib/api-client";
import { actionConsequence } from "@/lib/docker-state";
import { cn } from "@/lib/utils";

interface ConsoleLine {
  id: number;
  command: string;
  output: string;
  tone: "success" | "error" | "pending" | "muted";
}

function describeError(error: unknown): string {
  // Sans code métier, la réponse vient du réseau ou du proxy, pas de Martylab.
  if (error instanceof ApiClientError && error.code !== "unknown_error") {
    return error.message;
  }
  return "Martylab n'a pas confirmé la commande. Vérifie son effet avant de la relancer.";
}

export function CommandConsole() {
  const commandsQuery = useConsoleCommandsQuery();
  const executeMutation = useConsoleExecuteMutation();
  const dockerQuery = useDockerContainersQuery();

  const [lines, setLines] = useState<ConsoleLine[]>([]);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [pending, setPending] = useState<{ command: string; lineId: number } | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const outputRef = useRef<HTMLDivElement>(null);
  const counter = useRef(0);

  const commands = commandsQuery.data?.commands ?? [];
  const containers = dockerQuery.data?.available ? dockerQuery.data.containers : [];
  const busy = executeMutation.isPending;

  useEffect(() => {
    const node = outputRef.current;
    if (node) {
      node.scrollTop = node.scrollHeight;
    }
  }, [lines]);

  function updateLine(id: number, change: Partial<ConsoleLine>) {
    setLines((current) =>
      current.map((line) => (line.id === id ? { ...line, ...change } : line)),
    );
  }

  /** Sur un écran tactile, reprendre le focus rouvrirait le clavier. */
  function focusInput() {
    if (window.matchMedia("(pointer: fine)").matches) {
      inputRef.current?.focus();
    }
  }

  async function run(command: string, lineId: number, confirm: boolean) {
    updateLine(lineId, { output: "", tone: "pending" });
    try {
      const result = await executeMutation.mutateAsync({ input: command, confirm });
      updateLine(lineId, { output: result.output || "(aucune sortie)", tone: "success" });
    } catch (error) {
      if (error instanceof ApiClientError && error.code === "confirmation_required") {
        updateLine(lineId, { output: "En attente de ta confirmation.", tone: "muted" });
        setPending({ command, lineId });
        return;
      }
      updateLine(lineId, { output: describeError(error), tone: "error" });
    }
  }

  function cancelPending() {
    if (pending) {
      updateLine(pending.lineId, { output: "Annulée, rien n'a été exécuté.", tone: "muted" });
      setPending(null);
    }
  }

  function submit(raw: string) {
    const command = raw.trim();
    if (!command || busy) {
      return;
    }

    cancelPending();
    counter.current += 1;
    const lineId = counter.current;
    setLines((current) => [...current, { id: lineId, command, output: "", tone: "pending" }]);
    setHistory((current) =>
      [command, ...current.filter((entry) => entry !== command)].slice(0, 50),
    );
    setHistoryIndex(-1);
    setInput("");
    void run(command, lineId, false);
  }

  function showHistory(index: number) {
    setHistoryIndex(index);
    setInput(history[index] ?? "");
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (history.length > 0) {
        showHistory(Math.min(historyIndex + 1, history.length - 1));
      }
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      showHistory(Math.max(historyIndex - 1, -1));
    } else if (event.key === "l" && (event.ctrlKey || event.metaKey) && !pending) {
      event.preventDefault();
      setLines([]);
    }
  }

  function describePending(command: string): string {
    const match = /^docker\s+(start|stop|restart)\s+["']?([^\s"']+)/.exec(command);
    const audit = "La commande sera notée dans le journal d'audit.";
    if (!match?.[1] || !match[2]) {
      return audit;
    }
    // La console accepte aussi un identifiant : on retrouve le vrai nom.
    const reference = match[2];
    const name =
      containers.find((c) => c.name === reference || c.id.startsWith(reference))?.name ??
      reference;
    return `${actionConsequence(name, match[1] as DockerContainerAction)} ${audit}`;
  }

  // « docker logs » attend un conteneur : on propose les noms à toucher.
  const needsContainer = /^docker (logs|start|stop|restart) *$/.test(input);

  return (
    <div className="grid items-start gap-3.5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      <div className="min-w-0 space-y-3">
        <CommandShortcuts commands={commands} disabled={busy} onRun={submit} />

        <div
          ref={outputRef}
          className={cn(
            terminalSurface,
            "h-[min(40svh,30rem)] overflow-auto p-4 font-mono text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring lg:h-[min(58svh,34rem)]",
          )}
          role="log"
          aria-label="Sortie de la console"
          tabIndex={0}
        >
          {lines.length === 0 ? (
            <div className="space-y-1 font-sans text-muted-foreground">
              <p>Choisis une commande ou tape-la en bas.</p>
              <p className="max-lg:hidden">
                ↑ et ↓ parcourent l&apos;historique, Ctrl+L efface l&apos;écran.
              </p>
            </div>
          ) : (
            <ul className="space-y-4">
              {lines.map((line) => (
                <li key={line.id}>
                  <p className="font-semibold break-words">
                    <span className="text-muted-foreground" aria-hidden="true">
                      ${" "}
                    </span>
                    {line.command}
                  </p>
                  <pre
                    className={cn(
                      "mt-1",
                      line.tone === "success"
                        ? "overflow-x-auto"
                        : "break-words whitespace-pre-wrap",
                      line.tone === "error" && "text-destructive",
                      (line.tone === "pending" || line.tone === "muted") &&
                        "text-muted-foreground",
                    )}
                  >
                    {line.tone === "pending" ? "Exécution…" : line.output}
                  </pre>
                </li>
              ))}
            </ul>
          )}
        </div>

        {pending ? (
          <InlineConfirm
            title={`Exécuter « ${pending.command} » ?`}
            message={describePending(pending.command)}
            confirmLabel="Exécuter"
            disabled={busy}
            onConfirm={() => {
              setPending(null);
              void run(pending.command, pending.lineId, true);
              focusInput();
            }}
            onCancel={() => {
              cancelPending();
              focusInput();
            }}
          />
        ) : null}

        {needsContainer && containers.length > 0 ? (
          <div
            className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] lg:flex-wrap"
            role="group"
            aria-label="Choisir un conteneur"
          >
            {containers.map((container) => (
              <Button
                key={container.id}
                type="button"
                variant="secondary"
                className="h-11 rounded-xl px-3.5 font-mono md:h-9"
                disabled={busy}
                onClick={() => submit(`${input.trim()} ${container.name}`)}
              >
                {container.name}
              </Button>
            ))}
          </div>
        ) : null}

        <form
          className="flex items-center gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            submit(input);
          }}
        >
          <label className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-xl border border-input px-3.5 focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/50">
            <span className="font-mono text-muted-foreground" aria-hidden="true">
              $
            </span>
            <input
              ref={inputRef}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={onKeyDown}
              placeholder="help"
              maxLength={200}
              spellCheck={false}
              autoComplete="off"
              autoCapitalize="none"
              autoCorrect="off"
              enterKeyHint="go"
              aria-label="Commande de la console"
              className="h-full min-w-0 flex-1 bg-transparent font-mono text-base outline-none placeholder:text-muted-foreground md:text-sm"
            />
          </label>
          <Button
            type="submit"
            className="h-11 rounded-xl px-4"
            disabled={busy || input.trim().length === 0}
          >
            {busy ? <Loader2 className="animate-spin" aria-hidden="true" /> : null}
            Exécuter
          </Button>
        </form>
      </div>

      {commandsQuery.isError ? (
        <p className="rounded-2xl bg-card p-4.5 text-sm text-muted-foreground" role="alert">
          La liste des commandes est indisponible. Tu peux quand même en taper une.
        </p>
      ) : commandsQuery.isLoading ? (
        <div className="h-64 animate-pulse rounded-2xl bg-card" aria-hidden="true" />
      ) : (
        <CommandList
          commands={commands}
          disabled={busy}
          onRun={submit}
          onPrefill={(start) => {
            setInput(start);
            inputRef.current?.focus({ preventScroll: true });
            inputRef.current?.scrollIntoView({ block: "center" });
          }}
        />
      )}
    </div>
  );
}
