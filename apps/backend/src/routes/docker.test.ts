import express from "express";
import request from "supertest";
import { describe, expect, it, vi } from "vitest";
import type { SessionUser, UserRole } from "@martylab/shared";
import type { DockerClient } from "../connectors/docker/docker-client.js";
import type { Logger } from "../lib/logger.js";
import { createErrorHandler } from "../middleware/error-handler.js";
import { createDockerRouter } from "./docker.js";

function makeApp(role: UserRole) {
  const audit = vi.fn().mockResolvedValue(undefined);
  const docker = {
    isConfigured: true,
    getContainerLogs: vi.fn().mockResolvedValue("line"),
    stopContainer: vi.fn().mockResolvedValue(undefined),
  };
  const logger = { error: vi.fn(), warn: vi.fn() } as unknown as Logger;

  const app = express();
  app.use((req, _res, next) => {
    req.user = { id: "u1", username: "test", role } as SessionUser;
    next();
  });
  app.use(createDockerRouter(docker as unknown as DockerClient, audit));
  app.use(createErrorHandler(logger, true));
  return { app, audit, docker };
}

describe("docker router", () => {
  it.each(["guest", "user"] as const)("denies container logs to %s", async (role) => {
    const { app, docker } = makeApp(role);
    expect((await request(app).get("/containers/backend/logs")).status).toBe(403);
    expect(docker.getContainerLogs).not.toHaveBeenCalled();
  });

  it("serves container logs to an admin", async () => {
    const { app } = makeApp("admin");
    expect((await request(app).get("/containers/backend/logs")).status).toBe(200);
  });

  it("audits container actions, including failures", async () => {
    const { app, audit, docker } = makeApp("admin");
    expect((await request(app).post("/containers/backend/stop")).status).toBe(204);
    expect(audit).toHaveBeenLastCalledWith(
      expect.anything(), "docker", "stop", "backend", "success",
    );

    docker.stopContainer.mockRejectedValueOnce(new Error("boom"));
    expect((await request(app).post("/containers/backend/stop")).status).toBe(503);
    expect(audit).toHaveBeenLastCalledWith(
      expect.anything(), "docker", "stop", "backend", "error",
    );
  });
});
