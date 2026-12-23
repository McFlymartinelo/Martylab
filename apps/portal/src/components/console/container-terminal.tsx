import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Terminal as Xterm } from "@xterm/xterm";
import { FitAddon } from "@xterm/addon-fit";
import "@xterm/xterm/css/xterm.css";
import { Eraser } from "lucide-react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { InlineEmpty } from "@/components/cockpit/feedback";
import { Panel } from "@/components/cockpit/panel";
import { TERMINAL_BACKGROUND, terminalSurface } from "@/components/console/terminal-surface";
import { useDockerContainersQuery } from "@/features/docker/use-docker-query";
import { useMfaStatusQuery } from "@/features/auth/use-mfa";
import {
  useContainerTerminal,
  type ContainerTerminalStatus,
} from "@/features/console/use-container-terminal";
import { cn } from "@/lib/utils";

const SHELLS = ["/bin/sh", "/bin/bash", "/bin/ash"] as const;

const TERMINAL_THEME = {
  background: TERMINAL_BACKGROUND,
  foreground: "#e6edf3",
  cursor: "#7dd3fc",
  cursorAccent: TERMINAL_BACKGROUND,
  selectionBackground: "#334155",
  black: TERMINAL_BACKGROUND,
  red: "#f87171",
  green: "#4ade80",
  yellow: "#facc15",
  blue: "#60a5fa",
  magenta: "#c084fc",
  cyan: "#22d3ee",
  white: "#e2e8f0",
  brightBlack: "#64748b",
  brightRed: "#fca5a5",
  brightGreen: "#86efac",
  brightYellow: "#fde047",
  brightBlue: "#93c5fd",
  brightMagenta: "#d8b4fe",
  brightCyan: "#67e8f9",
  brightWhite: "#f8fafc",
};

/** Touches absentes d'un clavier de téléphone. */
const TOUCH_KEYS = [
  { label: "Échap", data: "\x1b" },
  { label: "Tab", data: "\t" },
  { label: "Ctrl+C", data: "\x03" },
  { label: "↑", name: "Flèche haut", data: "\x1b[A" },
  { label: "↓", name: "Flèche bas", data: "\x1b[B" },
] as const;

const fieldClass =
  "h-11 w-full rounded-xl border border-input bg-background px-3 text-base text-foreground outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50 disabled:opacity-50 md:h-9 md:text-sm";

const statusLabel: Record<ContainerTerminalStatus, string> = {
  idle: "Déconnecté",
  connecting: "Connexion…",
  connected: "Connecté",
  closed: "Session terminée",
  error: "Erreur",
};

const statusVariant: Record<
  ContainerTerminalStatus,
  "outline" | "info" | "success" | "destructive"
> = {
  idle: "outline",
  connecting: "info",
  connected: "success",
  closed: "outline",
  error: "destructive",
};

export function ContainerTerminal() {
  const mfa = useMfaStatusQuery().data;

  // Le serveur refuse de toute façon la connexion : on évite d'exposer un
  // terminal inutilisable et on explique la règle.
  if (mfa && !mfa.sessionVerified) {
    return (
      <Panel title="Second facteur requis">
        <p className="max-w-prose text-sm text-muted-foreground">
          {mfa.enabled
            ? "Le terminal donne un accès complet au conteneur. Déconnecte-toi, puis reconnecte-toi en saisissant ton code."
            : "Le terminal donne un accès complet au conteneur. Active d'abord la double authentification dans Réglages, onglet Sécurité."}
        </p>
        {!mfa.enabled ? (
          <Button className="mt-3 h-11 rounded-xl px-4 md:h-9" render={<Link to="/settings" />}>
            Ouvrir les réglages
          </Button>
        ) : null}
      </Panel>
    );
  }

  return <TerminalSession />;
}

function TerminalSession() {
  const dockerQuery = useDockerContainersQuery();
  const containers = useMemo(
    () =>
      dockerQuery.data?.available
        ? dockerQuery.data.containers.filter(
            (container) => container.state === "running",
          )
        : [],
    [dockerQuery.data],
  );

  const [chosenId, setChosenId] = useState<string>("");
  const [shell, setShell] = useState<string>("/bin/sh");
  const hostRef = useRef<HTMLDivElement>(null);
  const terminalRef = useRef<Xterm | null>(null);
  const fitRef = useRef<FitAddon | null>(null);

  const writeOutput = useCallback((data: string) => {
    terminalRef.current?.write(data);
  }, []);

  const { status, error, connect, disconnect, sendInput, resize } =
    useContainerTerminal({ onOutput: writeOutput });

  // Un conteneur arrêté ou recréé entre-temps ne doit pas rester sélectionné.
  const containerId = containers.some((container) => container.id === chosenId)
    ? chosenId
    : (containers[0]?.id ?? "");

  useEffect(() => {
    const host = hostRef.current;
    if (!host) {
      return;
    }

    const terminal = new Xterm({
      cursorBlink: true,
      convertEol: false,
      fontSize: 13,
      fontFamily:
        '"JetBrains Mono Variable", ui-monospace, SFMono-Regular, Menlo, monospace',
      scrollback: 4_000,
      theme: TERMINAL_THEME,
    });
    const fit = new FitAddon();
    terminal.loadAddon(fit);
    terminal.open(host);
    terminalRef.current = terminal;
    fitRef.current = fit;

    const dataDisposable = terminal.onData((data) => sendInput(data));

    // Appelé aussi au premier affichage, puis quand l'onglet redevient visible.
    const observer = new ResizeObserver(() => {
      // Onglet masqué : ajuster maintenant réduirait la session à deux colonnes.
      if (host.offsetWidth === 0) {
        return;
      }
      fit.fit();
      resize(terminal.cols, terminal.rows);
    });
    observer.observe(host);

    return () => {
      dataDisposable.dispose();
      observer.disconnect();
      terminal.dispose();
      terminalRef.current = null;
      fitRef.current = null;
    };
    // `dockerQuery` conditionne le montage de la div hôte : l'effet doit être
    // rejoué quand les conteneurs arrivent, sinon xterm ne s'initialise jamais.
  }, [resize, sendInput, dockerQuery.isLoading, dockerQuery.data?.available]);

  function start() {
    const terminal = terminalRef.current;
    const fit = fitRef.current;
    if (!terminal || !containerId) {
      return;
    }

    try {
      fit?.fit();
    } catch {
      // On garde la taille par défaut.
    }

    terminal.clear();
    terminal.focus();
    connect({
      containerId,
      shell,
      cols: fit?.proposeDimensions()?.cols ?? terminal.cols,
      rows: fit?.proposeDimensions()?.rows ?? terminal.rows,
    });
  }

  useEffect(() => {
    if (status === "connected") {
      terminalRef.current?.focus();
    }
  }, [status]);

  const busy = status === "connecting" || status === "connected";

  if (dockerQuery.data && !dockerQuery.data.available) {
    return (
      <InlineEmpty
        title="Docker n'est pas connecté"
        description="Sur le serveur, monte /var/run/docker.sock et définis DOCKER_SOCKET_PATH pour activer le terminal."
      />
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-end gap-2">
        <label className="min-w-0 flex-1 basis-40 space-y-1 text-sm text-muted-foreground md:max-w-72">
          <span className="block">Conteneur</span>
          <select
            value={containerId}
            onChange={(event) => setChosenId(event.target.value)}
            disabled={busy || containers.length === 0}
            className={fieldClass}
          >
            {containers.length === 0 ? (
              <option value="">
                {dockerQuery.isLoading ? "Chargement…" : "Aucun conteneur en marche"}
              </option>
            ) : null}
            {containers.map((container) => (
              <option key={container.id} value={container.id}>
                {container.name}
              </option>
            ))}
          </select>
        </label>

        <label className="w-32 space-y-1 text-sm text-muted-foreground">
          <span className="block">Shell</span>
          <select
            value={shell}
            onChange={(event) => setShell(event.target.value)}
            disabled={busy}
            className={fieldClass}
          >
            {SHELLS.map((entry) => (
              <option key={entry} value={entry}>
                {entry}
              </option>
            ))}
          </select>
        </label>

        <div className="flex items-center gap-2 max-md:w-full">
          {busy ? (
            <Button
              type="button"
              variant="destructive"
              className="h-11 rounded-xl px-4 max-md:flex-1 md:h-9"
              onClick={disconnect}
            >
              Fermer la session
            </Button>
          ) : (
            <Button
              type="button"
              className="h-11 rounded-xl px-4 max-md:flex-1 md:h-9"
              onClick={start}
              disabled={!containerId}
            >
              {status === "closed" || status === "error" ? "Reconnecter" : "Connecter"}
            </Button>
          )}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-11 rounded-xl md:size-9"
            aria-label="Effacer l'écran"
            onClick={() => terminalRef.current?.clear()}
          >
            <Eraser aria-hidden="true" />
          </Button>
          <Badge variant={statusVariant[status]} role="status">
            {statusLabel[status]}
          </Badge>
        </div>
      </div>

      {error ? (
        <p className="rounded-2xl bg-destructive/10 px-4.5 py-3 text-destructive" role="alert">
          {error}
        </p>
      ) : null}

      <div className={cn(terminalSurface, "h-[min(58svh,34rem)] min-h-64 overflow-hidden p-3")}>
        <div ref={hostRef} className="size-full" />
      </div>

      {status === "connected" ? (
        <div className="grid grid-cols-5 gap-2 md:hidden" role="group" aria-label="Touches">
          {TOUCH_KEYS.map((key) => (
            <Button
              key={key.label}
              type="button"
              variant="secondary"
              className="h-11 rounded-xl px-0"
              aria-label={"name" in key ? key.name : undefined}
              // Garde le focus, donc le clavier ouvert, dans le terminal.
              onPointerDown={(event) => event.preventDefault()}
              onClick={() => {
                sendInput(key.data);
                terminalRef.current?.focus();
              }}
            >
              {key.label}
            </Button>
          ))}
        </div>
      ) : null}

      <p className="text-sm text-muted-foreground">
        Le terminal s&apos;ouvre dans le conteneur choisi, jamais sur le serveur lui-même. Il se
        ferme après 30 minutes sans activité.
      </p>
    </div>
  );
}
