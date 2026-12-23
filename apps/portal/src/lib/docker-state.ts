export type ContainerStateVariant =
  | "success"
  | "secondary"
  | "outline"
  | "destructive";

export function containerStateVariant(state: string): ContainerStateVariant {
  if (state === "running") return "success";
  if (state === "exited" || state === "created") return "secondary";
  if (state === "paused" || state === "restarting") return "outline";
  return "destructive";
}

export function containerStateLabel(state: string): string {
  switch (state) {
    case "running":
      return "en marche";
    case "exited":
      return "arrêté";
    case "paused":
      return "en pause";
    case "restarting":
      return "redémarrage";
    case "created":
      return "créé";
    default:
      return state;
  }
}

export interface ContainerIssue {
  severity: "warning" | "critical";
  title: string;
  message: string;
}

/** Anomalie à signaler pour un conteneur, ou `null` si tout va bien. */
export function containerIssue(container: {
  name: string;
  state: string;
  status: string;
}): ContainerIssue | null {
  switch (container.state) {
    case "running":
      return container.status.includes("(unhealthy)")
        ? {
            severity: "warning",
            title: `${container.name} répond mal`,
            message: "Son contrôle de santé échoue.",
          }
        : null;
    case "exited":
      return {
        severity: "warning",
        title: `${container.name} est arrêté`,
        message: formatStoppedSince(container.status) ?? "Date d'arrêt inconnue.",
      };
    case "paused":
      return {
        severity: "warning",
        title: `${container.name} est en pause`,
        message: "Reprends-le depuis Portainer.",
      };
    case "restarting":
      return {
        severity: "critical",
        title: `${container.name} redémarre en boucle`,
        message: "Regarde ses logs pour trouver la cause.",
      };
    case "dead":
      return {
        severity: "critical",
        title: `${container.name} est bloqué`,
        message: "Docker n'arrive pas à l'arrêter proprement.",
      };
    default:
      return null;
  }
}

const durationUnits: Record<string, [string, string]> = {
  second: ["seconde", "secondes"],
  minute: ["minute", "minutes"],
  hour: ["heure", "heures"],
  day: ["jour", "jours"],
  week: ["semaine", "semaines"],
  month: ["mois", "mois"],
  year: ["an", "ans"],
};

/** « Exited (0) 2 days ago » → « Depuis 2 jours ». */
export function formatStoppedSince(status: string): string | null {
  const match = /(\d+|an?) (second|minute|hour|day|week|month|year)s? ago/i.exec(status);
  const unit = durationUnits[match?.[2]?.toLowerCase() ?? ""];
  if (!match || !unit) {
    return null;
  }
  const count = /^\d+$/.test(match[1] ?? "") ? Number(match[1]) : 1;
  return `Depuis ${count} ${count > 1 ? unit[1] : unit[0]}`;
}
