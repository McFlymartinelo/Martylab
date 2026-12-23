/**
 * Le backend envoie des requêtes POST vers l'URL d'abonnement fournie par le
 * navigateur. Sans filtre, un compte invité pourrait viser un service interne
 * (SSRF). Seuls les services push des navigateurs sont acceptés.
 */
const PUSH_HOSTS = [
  "fcm.googleapis.com",
  "android.googleapis.com",
  "push.services.mozilla.com",
  "push.apple.com",
  "notify.windows.com",
];

export function isAllowedPushEndpoint(endpoint: string): boolean {
  let url: URL;
  try {
    url = new URL(endpoint);
  } catch {
    return false;
  }

  if (url.protocol !== "https:" || url.port || url.username || url.password) {
    return false;
  }

  return PUSH_HOSTS.some(
    (host) => url.hostname === host || url.hostname.endsWith(`.${host}`),
  );
}
