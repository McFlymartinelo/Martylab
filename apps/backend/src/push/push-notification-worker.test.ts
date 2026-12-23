import { describe, expect, it } from "vitest";
import {
  parseTrackedItems,
  planPush,
  sanitizePushMessage,
} from "./push-notification-worker.js";

const INTERVAL = 5 * 60_000;
const COOLDOWN = 6 * 60 * 60_000;
const T0 = 1_700_000_000_000;

const netatmoAlert = {
  id: "orion-netatmo-unavailable",
  severity: "warning",
  title: "Netatmo indisponible",
  message: "L'API Netatmo ne répond plus depuis 10 min (3 échecs consécutifs).",
};

function planAt(
  now: number,
  items: Array<typeof netatmoAlert>,
  previous: ReturnType<typeof planPush>["tracked"] = [],
) {
  return planPush({ items, previous, now, intervalMs: INTERVAL, cooldownMs: COOLDOWN });
}

describe("planPush", () => {
  it("ignore une alerte vue sur un seul tick (micro-coupure)", () => {
    const first = planAt(T0, [netatmoAlert]);
    expect(first.candidates).toEqual([]);
    expect(first.tracked).toHaveLength(1);
    expect(first.tracked[0]!.firstSeenAt).toBe(T0);

    const second = planAt(T0 + INTERVAL, [], first.tracked);
    expect(second.candidates).toEqual([]);
    // L'alerte disparue reste mémorisée pour le cooldown.
    expect(second.tracked).toHaveLength(1);
  });

  it("pousse une alerte qui persiste un tick complet", () => {
    const first = planAt(T0, [netatmoAlert]);
    const second = planAt(T0 + INTERVAL, [netatmoAlert], first.tracked);

    expect(second.candidates.map((item) => item.id)).toEqual([netatmoAlert.id]);
  });

  it("tolère un tick légèrement en avance sur l'intervalle", () => {
    const first = planAt(T0, [netatmoAlert]);
    const early = planAt(T0 + INTERVAL - 2_000, [netatmoAlert], first.tracked);

    expect(early.candidates.map((item) => item.id)).toEqual([netatmoAlert.id]);
  });

  it("applique la même tolérance au cooldown, sans l'écourter d'un cycle", () => {
    const previous = [
      {
        id: netatmoAlert.id,
        severity: "warning",
        firstSeenAt: T0,
        lastSeenAt: T0 + COOLDOWN - INTERVAL,
        lastNotifiedAt: T0,
        lastNotifiedSeverity: "warning",
      },
    ];

    expect(
      planAt(T0 + COOLDOWN - INTERVAL, [netatmoAlert], previous).candidates,
    ).toEqual([]);
    expect(
      planAt(T0 + COOLDOWN - 2_000, [netatmoAlert], previous).candidates,
    ).toHaveLength(1);
  });

  it("n'accepte pas un tick rapproché (redémarrage) comme persistance", () => {
    const first = planAt(T0, [netatmoAlert]);
    const restart = planAt(T0 + 60_000, [netatmoAlert], first.tracked);

    expect(restart.candidates).toEqual([]);
  });

  it("n'envoie qu'un push par alerte pendant le cooldown", () => {
    const pushTicks: number[] = [];
    let tracked: ReturnType<typeof planPush>["tracked"] = [];
    const ticks = COOLDOWN / INTERVAL + 5;

    for (let i = 0; i <= ticks; i += 1) {
      const now = T0 + i * INTERVAL;
      const plan = planAt(now, [netatmoAlert], tracked);

      if (plan.candidates.length > 0) {
        pushTicks.push(i);
        for (const candidate of plan.tracked) {
          candidate.lastNotifiedAt = now;
          candidate.lastNotifiedSeverity = candidate.severity;
        }
      }

      tracked = plan.tracked;
    }

    // Push après un tick de persistance, puis seulement 6 h plus tard.
    expect(pushTicks).toEqual([1, 1 + COOLDOWN / INTERVAL]);
  });

  it("ne re-pousse pas une alerte qui clignote (apparition / disparition)", () => {
    const first = planAt(T0, [netatmoAlert]);
    const second = planAt(T0 + INTERVAL, [netatmoAlert], first.tracked);
    const notified = second.tracked.map((item) => ({
      ...item,
      lastNotifiedAt: T0 + INTERVAL,
      lastNotifiedSeverity: item.severity,
    }));

    const gone = planAt(T0 + 2 * INTERVAL, [], notified);
    const back = planAt(T0 + 3 * INTERVAL, [netatmoAlert], gone.tracked);
    expect(back.candidates).toEqual([]);

    const stillBack = planAt(T0 + 4 * INTERVAL, [netatmoAlert], back.tracked);
    expect(stillBack.candidates).toEqual([]);
  });

  it("re-notifie immédiatement une escalade de sévérité", () => {
    const previous = [
      {
        ...netatmoAlert,
        firstSeenAt: T0,
        lastSeenAt: T0 + INTERVAL,
        lastNotifiedAt: T0 + INTERVAL,
        lastNotifiedSeverity: "warning",
      },
    ];

    const plan = planAt(
      T0 + 2 * INTERVAL,
      [{ ...netatmoAlert, severity: "critical" }],
      previous,
    );

    expect(plan.candidates.map((item) => item.severity)).toEqual(["critical"]);
  });

  it("ordonne les candidats par sévérité", () => {
    const warning = { ...netatmoAlert, id: "warning" };
    const critical = { ...netatmoAlert, id: "critical", severity: "critical" };
    const first = planAt(T0, [warning, critical]);
    const second = planAt(T0 + INTERVAL, [warning, critical], first.tracked);

    expect(second.candidates.map((item) => item.id)).toEqual([
      "critical",
      "warning",
    ]);
  });

  it("oublie les alertes disparues au-delà de la rétention", () => {
    const first = planAt(T0, [netatmoAlert]);
    const later = planAt(T0 + 49 * 60 * 60_000, [], first.tracked);

    expect(later.tracked).toEqual([]);
  });
});

describe("sanitizePushMessage", () => {
  it("aplatit les retours à la ligne et les espaces multiples", () => {
    expect(sanitizePushMessage('Appel échoué\n(503) : {\n  "code": 27\n}')).toBe(
      'Appel échoué (503) : { "code": 27 }',
    );
  });

  it("tronque les messages trop longs", () => {
    const message = sanitizePushMessage("a".repeat(300), 20);
    expect(message).toHaveLength(20);
    expect(message.endsWith("…")).toBe(true);
  });
});

describe("parseTrackedItems", () => {
  it("ignore un état illisible ou invalide", () => {
    expect(parseTrackedItems(null)).toEqual([]);
    expect(parseTrackedItems("not json")).toEqual([]);
    expect(parseTrackedItems('[{"id":"x"}]')).toEqual([]);
  });

  it("relit un état valide", () => {
    const items = parseTrackedItems(
      JSON.stringify([
        {
          id: "orion-a",
          severity: "warning",
          firstSeenAt: T0,
          lastSeenAt: T0,
          lastNotifiedAt: null,
          lastNotifiedSeverity: null,
        },
      ]),
    );

    expect(items).toHaveLength(1);
    expect(items[0]!.id).toBe("orion-a");
  });
});
