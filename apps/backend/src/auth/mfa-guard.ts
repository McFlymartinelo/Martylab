import { AppError } from "../lib/errors.js";

/**
 * Protections TOTP par compte, complémentaires du rate-limit par IP.
 *
 * - Anti-rejeu : un code accepté ne peut plus servir (RFC 6238 §5.2), sinon un
 *   code intercepté reste utilisable pendant environ 90 s.
 * - Verrouillage : le rate-limit par IP ne protège pas d'une attaque répartie
 *   sur plusieurs adresses.
 *
 * L'état est en mémoire : le backend tourne en une seule instance. Un
 * redémarrage remet les compteurs à zéro. À déplacer en base si le backend
 * est un jour répliqué.
 */

const MAX_FAILURES = 10;
const FAILURE_WINDOW_MS = 15 * 60 * 1000;

interface FailureState {
  count: number;
  resetAt: number;
}

export function createMfaGuard(now: () => number = Date.now) {
  const failures = new Map<string, FailureState>();
  const lastCounters = new Map<string, number>();

  return {
    assertNotLocked(userId: string): void {
      const state = failures.get(userId);
      if (!state) {
        return;
      }
      if (state.resetAt <= now()) {
        failures.delete(userId);
        return;
      }
      if (state.count >= MAX_FAILURES) {
        throw new AppError(
          429,
          "mfa_locked",
          "Trop de codes invalides. Réessaie dans quelques minutes.",
        );
      }
    },

    recordFailure(userId: string): void {
      const state = failures.get(userId);
      if (!state || state.resetAt <= now()) {
        failures.set(userId, {
          count: 1,
          resetAt: now() + FAILURE_WINDOW_MS,
        });
        return;
      }
      state.count += 1;
    },

    recordSuccess(userId: string): void {
      failures.delete(userId);
    },

    /** Consomme un pas TOTP. Renvoie `false` si ce pas a déjà servi. */
    consumeCounter(userId: string, counter: number): boolean {
      const last = lastCounters.get(userId);
      if (last !== undefined && counter <= last) {
        return false;
      }
      lastCounters.set(userId, counter);
      return true;
    },

    /** Nouveau secret TOTP : les pas consommés avec l'ancien n'ont plus de sens. */
    resetCounter(userId: string): void {
      lastCounters.delete(userId);
    },
  };
}

export type MfaGuard = ReturnType<typeof createMfaGuard>;
