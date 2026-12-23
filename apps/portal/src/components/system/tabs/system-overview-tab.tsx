import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Activity } from "lucide-react";
import { useNotifications } from "@/features/notifications/notifications-context";
import {
  useSystemLiveQuery,
  useSystemOverviewQuery,
} from "@/features/system/use-system-metrics-query";
import { InlineEmpty } from "@/components/cockpit/feedback";
import { KeyValueList } from "@/components/cockpit/key-value-list";
import { Panel } from "@/components/cockpit/panel";
import { ConnectionsPanel } from "@/components/system/connections-panel";
import { CpuHistory } from "@/components/system/cpu-history";
import { Button } from "@/components/ui/button";
import {
  formatBytes,
  formatBytesPerSecond,
  formatIsoDate,
  formatTemperature,
  plural,
} from "@/lib/format";
import {
  sustainedCpuPercent,
  systemLevel,
  type SystemLevel,
  type systemThresholds,
} from "@/lib/system-levels";
import { cn } from "@/lib/utils";

const levelText: Record<Exclude<SystemLevel, "ok">, string> = {
  warning: "Élevé",
  critical: "Critique",
};

function ResourceTile({
  resource,
  label,
  percent,
  level,
  detail,
}: {
  resource: keyof typeof systemThresholds;
  label: string;
  percent: number;
  level: SystemLevel;
  detail: string;
}) {
  const rounded = Math.round(percent);

  return (
    <section
      className={cn(
        "rounded-2xl p-4.5",
        level === "critical"
          ? "bg-destructive text-destructive-foreground"
          : level === "warning"
            ? "bg-warn text-warn-foreground"
            : resource === "cpu"
              ? "bg-universe-server text-universe-server-foreground"
              : "bg-card text-card-foreground",
      )}
    >
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="text-base font-semibold tracking-normal">{label}</h2>
        {level !== "ok" ? <p className="text-sm font-semibold">{levelText[level]}</p> : null}
      </div>
      <p className="mt-1 text-3xl leading-tight font-semibold tracking-tight tabular-nums">
        {rounded} %
      </p>
      <div
        className="mt-3 h-2 overflow-hidden rounded-full bg-current/20"
        role="meter"
        aria-label={label}
        aria-valuenow={rounded}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div className="h-full rounded-full bg-current" style={{ width: `${rounded}%` }} />
      </div>
      <p className="mt-2 text-sm">{detail}</p>
    </section>
  );
}

function ServerIssues() {
  const { items } = useNotifications();
  // Mémoire, disque et processeur sont déjà signalés par leur tuile.
  const services = items.filter((item) => item.source === "service");
  const issues = items
    .filter((item) => item.source === "platform")
    .map(({ id, title, message, to }) => ({ id, title, message, to }));

  const [first, ...others] = services;
  if (first) {
    issues.push(
      others.length === 0
        ? first
        : {
            id: "services",
            title: `${services.length} services à vérifier`,
            message: services.map((item) => item.title).join(", "),
            to: first.to,
          },
    );
  }

  if (issues.length === 0) {
    return null;
  }

  return (
    <Panel title="À traiter">
      <ul className="-my-2 divide-y divide-border">
        {issues.map((item) => (
          <li key={item.id} className="flex min-h-12 items-center justify-between gap-3 py-2">
            <div className="min-w-0">
              <p className="font-medium break-words">{item.title}</p>
              <p className="text-sm text-muted-foreground">{item.message}</p>
            </div>
            {item.to !== "/system" ? (
              <Button
                className="h-11 rounded-xl px-4 md:h-9"
                render={<Link to={item.to} aria-label={`Voir : ${item.title}`} />}
              >
                Voir
              </Button>
            ) : null}
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function DetailsPanel() {
  const metrics = useSystemLiveQuery(1_000).data;
  const overviewQuery = useSystemOverviewQuery();
  const overview = overviewQuery.data;
  const missing = "Non disponible";

  const rows: { label: string; value: ReactNode }[] = [];
  if (metrics?.network) {
    rows.push(
      { label: "Réception", value: formatBytesPerSecond(metrics.network.receiveBytesPerSecond) },
      { label: "Envoi", value: formatBytesPerSecond(metrics.network.transmitBytesPerSecond) },
    );
  }
  if (overview) {
    const { load, swap, facts } = overview;
    rows.push(
      {
        label: "Charge sur 1, 5 et 15 min",
        value: load
          ? [load.one, load.five, load.fifteen]
              .map((value) => value.toLocaleString("fr-FR", { maximumFractionDigits: 2 }))
              .join(" · ")
          : missing,
      },
      { label: "Processus", value: load ? String(load.totalProcesses) : missing },
      {
        label: "Mémoire d'échange",
        value: swap
          ? `${formatBytes(swap.usedBytes)} sur ${formatBytes(swap.totalBytes)}`
          : missing,
      },
      { label: "Démarré le", value: facts.bootTime ? formatIsoDate(facts.bootTime) : missing },
    );
  }

  return (
    <Panel title="En détail">
      {rows.length > 0 ? (
        <KeyValueList items={rows} className="-my-1.5 tabular-nums" />
      ) : (
        <p className="text-sm text-muted-foreground">
          {overviewQuery.isError ? "Détails indisponibles." : "Chargement des détails…"}
        </p>
      )}
    </Panel>
  );
}

export function SystemOverviewTab() {
  const metricsQuery = useSystemLiveQuery(1_000);
  const metrics = metricsQuery.data;

  return (
    <div className="space-y-3.5">
      <ServerIssues />

      {metrics ? (
        <div className="grid gap-3.5 md:grid-cols-3">
          <ResourceTile
            resource="cpu"
            label="Processeur"
            percent={metrics.cpu.usagePercent}
            level={systemLevel("cpu", sustainedCpuPercent(metrics.cpu))}
            detail={[
              plural(metrics.cpu.cores, "cœur"),
              metrics.temperatureCelsius !== null
                ? formatTemperature(metrics.temperatureCelsius)
                : null,
            ]
              .filter((part) => part !== null)
              .join(", ")}
          />
          <ResourceTile
            resource="memory"
            label="Mémoire"
            percent={metrics.memory.usagePercent}
            level={systemLevel("memory", metrics.memory.usagePercent)}
            detail={`${formatBytes(metrics.memory.usedBytes)} sur ${formatBytes(metrics.memory.totalBytes)}`}
          />
          <ResourceTile
            resource="storage"
            label="Disque"
            percent={metrics.storage.usagePercent}
            level={systemLevel("storage", metrics.storage.usagePercent)}
            detail={`${formatBytes(metrics.storage.usedBytes)} sur ${formatBytes(metrics.storage.totalBytes)}`}
          />
        </div>
      ) : metricsQuery.isError ? (
        <InlineEmpty
          icon={Activity}
          title="Mesures indisponibles"
          description="Martylab n'arrive pas à lire les mesures du serveur. Nouvel essai automatique."
        />
      ) : (
        <div className="h-36 animate-pulse rounded-2xl bg-card" aria-hidden="true" />
      )}

      <div className="grid items-start gap-3.5 lg:grid-cols-2">
        <div className="space-y-3.5">
          {metrics ? (
            <Panel title="Processeur, dernières mesures">
              <CpuHistory values={metrics.cpu.history} />
            </Panel>
          ) : null}
          <DetailsPanel />
        </div>
        <ConnectionsPanel />
      </div>
    </div>
  );
}
