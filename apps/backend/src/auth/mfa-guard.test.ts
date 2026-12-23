import { describe, expect, it } from "vitest";
import { createMfaGuard } from "./mfa-guard.js";

describe("createMfaGuard", () => {
  it("refuses a TOTP step that was already used, or an older one", () => {
    const guard = createMfaGuard();
    expect(guard.consumeCounter("u1", 100)).toBe(true);
    expect(guard.consumeCounter("u1", 100)).toBe(false);
    expect(guard.consumeCounter("u1", 99)).toBe(false);
    expect(guard.consumeCounter("u1", 101)).toBe(true);
    expect(guard.consumeCounter("u2", 100)).toBe(true);
  });

  it("locks the account after 10 failures, then releases it", () => {
    let time = 0;
    const guard = createMfaGuard(() => time);
    for (let attempt = 0; attempt < 10; attempt += 1) {
      expect(() => guard.assertNotLocked("u1")).not.toThrow();
      guard.recordFailure("u1");
    }
    expect(() => guard.assertNotLocked("u1")).toThrow(/Trop de codes/);
    expect(() => guard.assertNotLocked("u2")).not.toThrow();

    time = 15 * 60 * 1000;
    expect(() => guard.assertNotLocked("u1")).not.toThrow();
  });

  it("clears failures after a success", () => {
    const guard = createMfaGuard();
    for (let attempt = 0; attempt < 9; attempt += 1) guard.recordFailure("u1");
    guard.recordSuccess("u1");
    guard.recordFailure("u1");
    expect(() => guard.assertNotLocked("u1")).not.toThrow();
  });
});
