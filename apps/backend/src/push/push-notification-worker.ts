import { eq } from "drizzle-orm";
import type { Database } from "../db/client.js";
import { pushNotificationSnapshots } from "../db/schema.js";
import type { MatchdayClient } from "../connectors/matchday/matchday-client.js";
import type { OrionClient } from "../connectors/orion/orion-client.js";
import type { PushService } from "./push-service.js";
import type { Logger } from "../lib/logger.js";

interface UserLookup {
  id: string;
  username: string;
  displayName: string;
}

interface DigestItem {
  id: string;
  severity: string;
  title: string;
  message: string;
}

/** État mémorisé par alerte, persisté en JSON dans `push_notification_snapshots`. */
export interface TrackedItem {
  id: string;
  severity: string;
  /** Premier tick où l'alerte a été vue dans sa forme actuelle. */
  firstSeenAt: number;
  /** Dernier tick où l'alerte était présente (sert à détecter une disparition). */
  lastSeenAt: number;
  /** Dernier envoi push pour cette alerte (cooldown). */
  lastNotifiedAt: number | null;
  /** Sévérité du dernier envoi, pour re-notifier une escalade sans attendre. */
  lastNotifiedSeverity: string | null;
}

export interface PushPlan {
  tracked: TrackedItem[];
  candidates: TrackedItem[];
}

const SEVERITY_RANK: Record<string, number> = {
  info: 0,
  warning: 1,
  critical: 2,
};

/** Une alerte doit survivre au moins un tick complet avant d'être poussée. */
const MIN_PERSISTENCE_TICKS = 1;
/**
 * Deux ticks ne sont jamais espacés d'exactement `intervalMs` (minuteur, durée
 * des appels aux connecteurs). Sans marge, un tick en avance de quelques
 * millisecondes reporterait l'envoi d'un cycle entier.
 */
const TICK_TOLERANCE_RATIO = 0.1;
/** Silence imposé entre deux pushs portant sur la même alerte. */
const DEFAULT_COOLDOWN_MS = 6 * 60 * 60 * 1000;
/** Durée de conservation d'une alerte disparue (mémoire du cooldown). */
const TRACK_RETENTION_MS = 48 * 60 * 60 * 1000;
const MAX_MESSAGE_LENGTH = 180;

function severityRank(severity: string): number {
  return SEVERITY_RANK[severity] ?? 0;
}

/**
 * Les messages viennent de connecteurs externes (Orion, Matchday) et peuvent
 * contenir des retours à la ligne ou un dump JSON : on aplatit et on tronque
 * pour garder une notification lisible.
 */
export function sanitizePushMessage(
  message: string,
  maxLength = MAX_MESSAGE_LENGTH,
): string {
  const flat = message.replace(/\s+/g, " ").trim();
  if (flat.length <= maxLength) {
    return flat;
  }
  return `${flat.slice(0, maxLength - 1).trimEnd()}…`;
}

function isTrackedItem(value: unknown): value is TrackedItem {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const item = value as Partial<TrackedItem>;
  return (
    typeof item.id === "string" &&
    typeof item.severity === "string" &&
    typeof item.firstSeenAt === "number" &&
    typeof item.lastSeenAt === "number" &&
    (item.lastNotifiedAt === null || typeof item.lastNotifiedAt === "number") &&
    (item.lastNotifiedSeverity === null ||
      typeof item.lastNotifiedSeverity === "string")
  );
}

export function parseTrackedItems(raw: string | null | undefined): TrackedItem[] {
  if (!raw) {
    return [];
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isTrackedItem) : [];
  } catch {
    return [];
  }
}

/**
 * Décide quelles alertes méritent un push.
 *
 * Une alerte n'est poussée que si elle est encore présente, qu'elle a survécu
 * à un tick complet et qu'aucun push ne la concernait récemment. Une
 * aggravation de sévérité court-circuite le cooldown.
 */
export function planPush(input: {
  items: DigestItem[];
  previous: TrackedItem[];
  now: number;
  intervalMs: number;
  cooldownMs: number;
}): PushPlan {
  const { items, previous, now, intervalMs, cooldownMs } = input;
  const toleranceMs = intervalMs * TICK_TOLERANCE_RATIO;
  const currentById = new Map(items.map((item) => [item.id, item]));
  const activeIds = new Set(items.map((item) => item.id));
  const tracked: TrackedItem[] = [];

  for (const trackedItem of previous) {
    const current = currentById.get(trackedItem.id);

    if (current) {
      currentById.delete(trackedItem.id);
      // Alerte absente au tick précédent : nouvelle occurrence, le compteur de
      // persistance repart de zéro (le cooldown reste appliqué).
      const reappeared = now - trackedItem.lastSeenAt > intervalMs * 1.5;
      tracked.push({
        ...trackedItem,
        severity: current.severity,
        firstSeenAt: reappeared ? now : trackedItem.firstSeenAt,
        lastSeenAt: now,
      });
      continue;
    }

    // Alerte disparue : on la garde un moment pour ne pas re-notifier sa
    // réapparition pendant le cooldown.
    if (now - trackedItem.lastSeenAt <= TRACK_RETENTION_MS) {
      tracked.push(trackedItem);
    }
  }

  for (const [id, item] of currentById) {
    tracked.push({
      id,
      severity: item.severity,
      firstSeenAt: now,
      lastSeenAt: now,
      lastNotifiedAt: null,
      lastNotifiedSeverity: null,
    });
  }

  const candidates = tracked
    .filter((item) => {
      if (!activeIds.has(item.id)) {
        return false;
      }
      if (now - item.firstSeenAt < intervalMs * MIN_PERSISTENCE_TICKS - toleranceMs) {
        return false;
      }

      const escalated =
        item.lastNotifiedSeverity !== null &&
        severityRank(item.severity) > severityRank(item.lastNotifiedSeverity);
      if (escalated) {
        return true;
      }

      return (
        item.lastNotifiedAt === null ||
        now - item.lastNotifiedAt >= cooldownMs - toleranceMs
      );
    })
    .sort(
      (a, b) =>
        severityRank(b.severity) - severityRank(a.severity) ||
        a.firstSeenAt - b.firstSeenAt,
    );

  return { tracked, candidates };
}

export function createPushNotificationWorker(input: {
  db: NonNullable<Database>;
  pushService: PushService;
  orionClient: OrionClient;
  matchdayClient: MatchdayClient;
  lookupUser: (userId: string) => Promise<UserLookup | null>;
  logger: Logger;
  intervalMs?: number;
}) {
  const intervalMs = input.intervalMs ?? 5 * 60 * 1000;

  async function collectDigest(user: UserLookup): Promise<DigestItem[]> {
    const items: DigestItem[] = [];

    if (input.orionClient.isConfigured) {
      const online = await input.orionClient.checkHealth();
      if (online) {
        const orion = await input.orionClient.getNotifications();
        for (const item of orion.items) {
          if (item.severity === "warning" || item.severity === "critical") {
            items.push({
              id: `orion-${item.id}`,
              severity: item.severity,
              title: item.title,
              message: item.message,
            });
          }
        }
      }
    }

    if (input.matchdayClient.isConfigured) {
      const health = await input.matchdayClient.checkHealth();
      if (health.configured && health.online) {
        const matchday = await input.matchdayClient.getNotifications({
          martylabUsername: user.username,
          martylabDisplayName: user.displayName,
        });

        for (const item of matchday.items) {
          if (item.severity === "warning") {
            items.push({
              id: `matchday-${item.id}`,
              severity: item.severity,
              title: item.title,
              message: item.message,
            });
          }
        }
      }
    }

    return items;
  }

  async function tick() {
    if (!input.pushService.isConfigured) {
      return;
    }

    const userIds = await input.pushService.listUserIdsWithSubscriptions();

    for (const userId of userIds) {
      try {
        const user = await input.lookupUser(userId);
        if (!user) {
          continue;
        }

        const now = Date.now();
        const items = await collectDigest(user);

        const [snapshot] = await input.db
          .select()
          .from(pushNotificationSnapshots)
          .where(eq(pushNotificationSnapshots.userId, userId))
          .limit(1);

        const plan = planPush({
          items,
          previous: parseTrackedItems(snapshot?.trackedItems),
          now,
          intervalMs,
          cooldownMs: DEFAULT_COOLDOWN_MS,
        });

        if (plan.candidates.length > 0) {
          const itemsById = new Map(items.map((item) => [item.id, item]));
          const primary = itemsById.get(plan.candidates[0]!.id);

          if (primary) {
            await input.pushService.sendToUser(userId, {
              title: primary.title,
              body:
                plan.candidates.length > 1
                  ? `${sanitizePushMessage(primary.message)} (+${plan.candidates.length - 1} autre(s))`
                  : sanitizePushMessage(primary.message),
              url: "/",
            });

            for (const candidate of plan.candidates) {
              candidate.lastNotifiedAt = now;
              candidate.lastNotifiedSeverity = candidate.severity;
            }
          }
        }

        const trackedItems = JSON.stringify(plan.tracked);

        await input.db
          .insert(pushNotificationSnapshots)
          .values({ userId, trackedItems })
          .onConflictDoUpdate({
            target: pushNotificationSnapshots.userId,
            set: { trackedItems, updatedAt: new Date(now) },
          });
      } catch (error) {
        input.logger.warn({ err: error, userId }, "Push notification tick failed");
      }
    }
  }

  let timer: NodeJS.Timeout | null = null;

  return {
    start() {
      if (!input.pushService.isConfigured || timer) {
        return;
      }

      timer = setInterval(() => {
        void tick();
      }, intervalMs);

      void tick();
    },

    stop() {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
    },
  };
}
