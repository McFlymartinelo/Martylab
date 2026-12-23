import { useDockerContainersQuery } from "@/features/docker/use-docker-query";
import { useHealthQuery } from "@/features/health/use-health-query";
import {
  useMatchdayNotificationsQuery,
  useMatchdayStatusQuery,
} from "@/features/matchday/use-matchday-query";
import type { NotificationItem } from "@/features/notifications/notifications-context";
import {
  useOrionNotificationsQuery,
  useOrionStatusQuery,
} from "@/features/orion/use-orion-query";
import { useSystemLiveQuery } from "@/features/system/use-system-metrics-query";
import { containerIssue } from "@/lib/docker-state";
import { resolvePlatformStatus } from "@/lib/platform-status";
import { sustainedCpuPercent, systemLevel, systemThresholds } from "@/lib/system-levels";

/**
 * Unique source des alertes : la cloche et l'accueil affichent la même liste,
 * pour ne jamais annoncer deux états contradictoires.
 */
export function useNotificationItems() {
  const healthQuery = useHealthQuery();
  const dockerQuery = useDockerContainersQuery();
  const orionStatusQuery = useOrionStatusQuery();
  const orionQuery = useOrionNotificationsQuery(
    orionStatusQuery.data?.configured === true && orionStatusQuery.data.online,
  );
  const matchdayStatusQuery = useMatchdayStatusQuery();
  const matchdayQuery = useMatchdayNotificationsQuery(
    matchdayStatusQuery.data?.configured === true && matchdayStatusQuery.data.online,
  );
  // Une lecture par minute suffit pour des alertes de seuil.
  const metricsQuery = useSystemLiveQuery(60_000);

  const items: NotificationItem[] = [];

  const platform = resolvePlatformStatus({
    isLoading: healthQuery.isLoading,
    isError: healthQuery.isError,
    status: healthQuery.data?.status,
    database: healthQuery.data?.database,
  });
  if (platform.tone === "danger" || platform.tone === "warn") {
    items.push({
      id: "platform-health",
      source: "platform",
      sourceLabel: "Martylab",
      severity: "critical",
      title:
        platform.tone === "danger" ? "Martylab ne répond plus" : "Martylab fonctionne en partie",
      message: platform.label,
      to: "/system",
    });
  }

  const containers = dockerQuery.data?.available ? dockerQuery.data.containers : null;
  for (const container of containers ?? []) {
    const issue = containerIssue(container);
    if (issue) {
      items.push({
        id: `service-${container.id}`,
        source: "service",
        sourceLabel: "Services",
        severity: issue.severity,
        title: issue.title,
        message: issue.message,
        to: "/services",
      });
    }
  }

  const metrics = metricsQuery.data;
  if (metrics) {
    const resources = [
      ["cpu", "Processeur", sustainedCpuPercent(metrics.cpu)],
      ["memory", "Mémoire", metrics.memory.usagePercent],
      ["storage", "Disque", metrics.storage.usagePercent],
    ] as const;
    for (const [id, label, value] of resources) {
      const { warningAt, criticalAt } = systemThresholds[id];
      const level = systemLevel(id, value);
      if (level !== "ok") {
        items.push({
          id: `system-${id}`,
          source: "system",
          sourceLabel: metrics.source === "host" ? "Serveur" : "Conteneur Martylab",
          severity: level,
          title: `${label} à ${Math.round(value)} %`,
          message: `Alerte à ${warningAt} %, critique à ${criticalAt} %.`,
          to: "/system",
        });
      }
    }
  }

  for (const item of orionQuery.data?.items ?? []) {
    items.push({
      id: `orion-${item.id}`,
      source: "orion",
      sourceLabel: "Orion",
      severity: item.severity,
      title: item.title,
      message: item.message,
      to: "/house",
    });
  }

  for (const item of matchdayQuery.data?.items ?? []) {
    items.push({
      id: `matchday-${item.id}`,
      source: "matchday",
      sourceLabel: "Matchday",
      severity: item.severity,
      title: item.title,
      message: item.message,
      to: "/matchday",
    });
  }

  const hasSource =
    containers !== null ||
    metrics !== undefined ||
    orionQuery.data !== undefined ||
    matchdayQuery.data !== undefined;

  return {
    items,
    isLoading:
      dockerQuery.isLoading ||
      metricsQuery.isLoading ||
      orionQuery.isLoading ||
      matchdayQuery.isLoading,
    /** Sources dont la liste est à jour : une alerte absente y est donc résolue. */
    settledPrefixes: [
      ...(containers ? ["service-"] : []),
      ...(platform.tone === "ok" ? ["platform-"] : []),
    ],
    emptyMessage: hasSource
      ? "Aucune alerte pour le moment."
      : "Aucune source d'alertes disponible.",
  };
}
