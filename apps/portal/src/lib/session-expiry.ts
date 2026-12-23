const STORAGE_KEY = "martylab.session-expired";

/**
 * Marker used to explain a redirect to /login. Only a 401 `unauthenticated`
 * sets it; a normal logout leaves it untouched.
 */
export function markSessionExpired(): void {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, "1");
  } catch {
    // Storage disabled (private mode): the redirect alone is enough.
  }
}

export function hasSessionExpired(): boolean {
  try {
    return window.sessionStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

export function clearSessionExpired(): void {
  try {
    window.sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nothing to clear when storage is unavailable.
  }
}
