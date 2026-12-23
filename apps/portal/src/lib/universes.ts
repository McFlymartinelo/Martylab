/** Couleur d'un univers, partagée par la navigation et les tuiles (ADR-026). */
export type UniverseTone =
  | "home"
  | "assistant"
  | "matchday"
  | "photos"
  | "jellyfin"
  | "server"
  | "console"
  | "neutral";

export const universeClass: Record<UniverseTone, string> = {
  home: "bg-universe-home text-universe-home-foreground",
  assistant: "bg-universe-assistant text-universe-assistant-foreground",
  matchday: "bg-universe-matchday text-universe-matchday-foreground",
  photos: "bg-universe-photos text-universe-photos-foreground",
  jellyfin: "bg-universe-jellyfin text-universe-jellyfin-foreground",
  server: "bg-universe-server text-universe-server-foreground",
  console: "bg-universe-console text-universe-console-foreground",
  neutral: "bg-universe-neutral text-universe-neutral-foreground",
};
