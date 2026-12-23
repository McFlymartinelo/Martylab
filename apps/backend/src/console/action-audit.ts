import type { Request } from "express";
import type { Logger } from "../lib/logger.js";
import type { ConsoleRepository } from "./console-repository.js";

export type ContainerAction = "start" | "stop" | "restart";

/**
 * Trace les actions conteneur lancées hors de la Console (page Services,
 * Portainer) dans le même journal d'audit que les commandes typées.
 */
export function createActionAudit(
  repository: ConsoleRepository | null,
  logger: Logger,
) {
  return async function auditContainerAction(
    req: Request,
    source: "docker" | "portainer",
    action: ContainerAction,
    containerId: string,
    status: "success" | "error",
  ): Promise<void> {
    if (!repository || !req.user) {
      return;
    }

    try {
      await repository.record({
        userId: req.user.id,
        username: req.user.username,
        command: `${source} ${action} ${containerId}`,
        status,
        risk: action === "start" ? "write" : "destructive",
        outputPreview: "Action lancée depuis l'interface.",
      });
    } catch (error) {
      // L'action a déjà eu lieu : l'échec d'audit est tracé, pas masqué.
      logger.error({ err: error }, "Unable to write container audit entry");
    }
  };
}

export type ActionAudit = ReturnType<typeof createActionAudit>;
