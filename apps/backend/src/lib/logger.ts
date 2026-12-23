import pino, { type DestinationStream } from "pino";
import type { Env } from "../config/env.js";

/**
 * pino-http journalise tous les en-têtes par défaut. Sans ce masquage, le
 * cookie de session de chaque requête finit en clair dans les logs Docker.
 */
const SENSITIVE_PATHS = [
  "req.headers.cookie",
  "req.headers.authorization",
  'res.headers["set-cookie"]',
];

export function createLogger(env: Env, destination?: DestinationStream) {
  const isDevelopment = env.NODE_ENV === "development";

  const options = {
    level: env.LOG_LEVEL,
    redact: { paths: SENSITIVE_PATHS, censor: "[masqué]" },
    ...(isDevelopment && !destination
      ? {
          transport: {
            target: "pino-pretty",
            options: {
              colorize: true,
              translateTime: "SYS:standard",
            },
          },
        }
      : {}),
  };

  return destination ? pino(options, destination) : pino(options);
}

export type Logger = ReturnType<typeof createLogger>;
