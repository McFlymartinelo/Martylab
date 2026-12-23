import type { SystemMetricsResponse } from "@martylab/shared";

export type SystemLevel = "ok" | "warning" | "critical";

/** Seuils uniques : les alertes, la page Système et les barres disent la même chose. */
export const systemThresholds = {
  cpu: { warningAt: 80, criticalAt: 90 },
  memory: { warningAt: 85, criticalAt: 95 },
  storage: { warningAt: 85, criticalAt: 95 },
} as const;

export function systemLevel(
  resource: keyof typeof systemThresholds,
  percent: number,
): SystemLevel {
  const { warningAt, criticalAt } = systemThresholds[resource];
  if (percent >= criticalAt) return "critical";
  if (percent >= warningAt) return "warning";
  return "ok";
}

/** Moyenne des dernières mesures : un pic d'une seconde n'est pas une alerte. */
export function sustainedCpuPercent(cpu: SystemMetricsResponse["cpu"]): number {
  const recent = cpu.history.slice(-5);
  return recent.length > 0
    ? recent.reduce((sum, value) => sum + value, 0) / recent.length
    : cpu.usagePercent;
}
