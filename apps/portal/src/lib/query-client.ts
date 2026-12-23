import { MutationCache, QueryCache, QueryClient } from "@tanstack/react-query";
import { ApiClientError } from "@/lib/api-client";
import { authQueryKey } from "@/lib/query-keys";
import { markSessionExpired } from "@/lib/session-expiry";

function isExpiredSession(error: unknown): boolean {
  return (
    error instanceof ApiClientError &&
    error.status === 401 &&
    error.code === "unauthenticated"
  );
}

/**
 * A session can expire (7 days by default) or be revoked (logout elsewhere,
 * enabling 2FA, secret rotation) while a tab stays open. Without this guard the
 * shell keeps rendering with a cached user, every panel falls back to
 * "indisponible", and the app looks broken even though the backend is healthy.
 *
 * Dropping the cached user makes `RequireAuth` send the visitor back to
 * /login; clearing the other queries prevents stale data from another session
 * from flashing on screen.
 */
function handleUnauthorized() {
  markSessionExpired();
  queryClient.setQueryData(authQueryKey, null);
  queryClient.removeQueries({
    predicate: (query) => query.queryKey[0] !== "auth",
  });
}

export const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error, query) => {
      if (!isExpiredSession(error)) return;
      // The auth query already resolves a 401 to `null` itself.
      if (query.queryKey[0] === "auth") return;
      handleUnauthorized();
    },
  }),
  // A 401 from a form (login credentials, MFA code) is a failed attempt, not
  // an expired session, so only the `unauthenticated` code triggers a logout.
  mutationCache: new MutationCache({
    onError: (error) => {
      if (!isExpiredSession(error)) return;
      handleUnauthorized();
    },
  }),
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});
