import { Router } from "express";
import type {
  PortainerOverviewResponse,
  PortainerStatusResponse,
} from "@martylab/shared";
import type { ActionAudit } from "../console/action-audit.js";
import type { PortainerClient } from "../connectors/portainer/portainer-client.js";
import { AppError } from "../lib/errors.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const CONTAINER_ID_PATTERN = /^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,127}$/;

export function createPortainerRouter(
  portainerClient: PortainerClient,
  audit: ActionAudit,
) {
  const portainerRouter = Router();

  portainerRouter.get("/status", requireAuth, async (_req, res) => {
    const body: PortainerStatusResponse = await portainerClient.checkStatus();
    res.status(200).json(body);
  });

  portainerRouter.get("/overview", requireAuth, async (_req, res) => {
    const body: PortainerOverviewResponse = await portainerClient.getOverview();
    res.status(200).json(body);
  });

  portainerRouter.post(
    "/containers/:containerId/:action",
    requireAuth,
    requireRole("admin"),
    async (req, res, next) => {
      const containerId = req.params.containerId;
      const action = req.params.action;

      if (
        typeof containerId !== "string" ||
        !CONTAINER_ID_PATTERN.test(containerId) ||
        (action !== "start" && action !== "stop" && action !== "restart")
      ) {
        next(new AppError(400, "invalid_action", "Invalid container action."));
        return;
      }

      if (!portainerClient.isConfigured) {
        next(
          new AppError(503, "portainer_not_configured", "Portainer is not configured."),
        );
        return;
      }

      try {
        await portainerClient.containerAction(containerId, action);
        await audit(req, "portainer", action, containerId, "success");
        res.status(200).json({ ok: true });
      } catch (error) {
        await audit(req, "portainer", action, containerId, "error");
        next(
          new AppError(
            503,
            "portainer_action_failed",
            "Portainer action failed.",
            { cause: error },
          ),
        );
      }
    },
  );

  return portainerRouter;
}
