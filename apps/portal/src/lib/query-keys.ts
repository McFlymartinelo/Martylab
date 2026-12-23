/**
 * Query keys shared outside the feature that owns them.
 *
 * `authQueryKey` lives here (instead of `features/auth/use-auth-query.ts`) so
 * the global query cache can react to a 401 without importing a React hook
 * module.
 */
export const authQueryKey = ["auth", "me"] as const;
