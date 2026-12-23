import type { DockerContainerAction } from "@martylab/shared";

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

/** Actions que Docker accepte dans cet état. */
export function containerActions(state: string): DockerContainerAction[] {
  switch (state) {
    case "running":
    case "restarting":
      return ["restart", "stop"];
    case "exited":
    case "created":
      return ["start"];
    default:
      return [];
  }
}

const platformApps = new Set(["martylab", "portainer", "cloudflared"]);

/** Services dont dépend l'accès au portail ou sa gestion, à séparer des applications. */
export function isPlatformContainer(name: string): boolean {
  return platformApps.has(appName(name));
}

/** « martylab-backend-1 » → « martylab ». */
function appName(containerName: string): string {
  return containerName.toLowerCase().split(/[-_]/)[0] ?? containerName;
}

/** Ce que l'action coupe vraiment, y compris l'accès au portail lui-même. */
export function actionConsequence(name: string, action: DockerContainerAction): string {
  const app = appName(name);
  if (action !== "start" && (app === "martylab" || app === "cloudflared")) {
    return action === "stop"
      ? "Tu risques de perdre l'accès à Martylab. Il faudra alors relancer ce service depuis le serveur."
      : "Martylab peut être coupé pendant le redémarrage. Recharge la page si elle ne répond plus.";
  }
  switch (action) {
    case "start":
      return "Le service va démarrer.";
    case "stop":
      return "Il restera arrêté jusqu'à ce que tu le démarres.";
    case "restart":
      return "Il sera coupé quelques instants.";
  }
}

export interface ContainerIssue {
  severity: "warning" | "critical";
  title: string;
  message: string;
  /** État court, à côté du nom du service. */
  summary: string;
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
            summary: "Répond mal",
          }
        : null;
    case "exited": {
      const since = formatStoppedSince(container.status);
      return {
        severity: "warning",
        title: `${container.name} est arrêté`,
        message: since ?? "Date d'arrêt inconnue.",
        summary: since ? `Arrêté ${since.toLowerCase()}` : "Arrêté",
      };
    }
    case "paused":
      return {
        severity: "warning",
        title: `${container.name} est en pause`,
        message: "Reprends-le depuis Portainer.",
        summary: "En pause, à reprendre depuis Portainer",
      };
    case "restarting":
      return {
        severity: "critical",
        title: `${container.name} redémarre en boucle`,
        message: "Regarde ses logs pour trouver la cause.",
        summary: "Redémarre en boucle",
      };
    case "dead":
      return {
        severity: "critical",
        title: `${container.name} est bloqué`,
        message: "Docker n'arrive pas à l'arrêter proprement.",
        summary: "Bloqué",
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

function formatDockerDuration(text: string): string | null {
  const match = /(\d+|an?) (second|minute|hour|day|week|month|year)s?/i.exec(text);
  const unit = durationUnits[match?.[2]?.toLowerCase() ?? ""];
  if (!match || !unit) {
    return null;
  }
  const count = /^\d+$/.test(match[1] ?? "") ? Number(match[1]) : 1;
  return `Depuis ${count} ${count > 1 ? unit[1] : unit[0]}`;
}

/** « Exited (0) 2 days ago » → « Depuis 2 jours ». */
export function formatStoppedSince(status: string): string | null {
  return status.endsWith(" ago") ? formatDockerDuration(status) : null;
}

/** « Up 9 days (healthy) » → « Depuis 9 jours ». */
export function formatRunningSince(status: string): string | null {
  return status.startsWith("Up ") ? formatDockerDuration(status) : null;
}
