export function greeting(displayName: string | undefined, now = new Date()): string {
  const hour = now.getHours();
  const hello = hour >= 18 || hour < 5 ? "Bonsoir" : "Bonjour";
  const firstName = displayName?.trim().split(/\s+/)[0];
  return firstName ? `${hello} ${firstName}` : hello;
}

export function todayLabel(now = new Date()): string {
  const label = new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(now);
  return label.charAt(0).toUpperCase() + label.slice(1);
}
