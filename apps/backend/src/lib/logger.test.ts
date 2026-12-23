import { Writable } from "node:stream";
import express from "express";
import { pinoHttp } from "pino-http";
import request from "supertest";
import { expect, it } from "vitest";
import type { Env } from "../config/env.js";
import { createLogger } from "./logger.js";

it("never writes session cookies or tokens to the logs", async () => {
  let output = "";
  const destination = new Writable({
    write(chunk, _encoding, callback) {
      output += String(chunk);
      callback();
    },
  });
  const env = { NODE_ENV: "production", LOG_LEVEL: "info" } as Env;

  const app = express();
  app.use(pinoHttp({ logger: createLogger(env, destination) }));
  app.get("/", (_req, res) => {
    res.cookie("martylab_session", "issued-secret").send("ok");
  });

  await request(app)
    .get("/")
    .set("Cookie", "martylab_session=incoming-secret")
    .set("Authorization", "Bearer api-secret");

  expect(output).toContain("request completed");
  expect(output).not.toMatch(/issued-secret|incoming-secret|api-secret/);
});
