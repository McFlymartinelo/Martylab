import { describe, expect, it } from "vitest";
import { isAllowedPushEndpoint } from "./push-endpoint.js";

describe("isAllowedPushEndpoint", () => {
  it.each([
    "https://fcm.googleapis.com/fcm/send/abc",
    "https://updates.push.services.mozilla.com/wpush/v2/abc",
    "https://web.push.apple.com/abc",
    "https://wns2-par02p.notify.windows.com/w/?token=abc",
  ])("accepts browser push service %s", (endpoint) => {
    expect(isAllowedPushEndpoint(endpoint)).toBe(true);
  });

  it.each([
    "http://fcm.googleapis.com/x",
    "https://fcm.googleapis.com:8443/x",
    "https://192.168.1.10/x",
    "https://portainer:9443/x",
    "https://evilpush.apple.com.example/x",
    "https://notpush.apple.com.evil.fr/x",
    "https://fcm.googleapis.com@127.0.0.1/x",
    "not-a-url",
  ])("rejects %s", (endpoint) => {
    expect(isAllowedPushEndpoint(endpoint)).toBe(false);
  });
});
