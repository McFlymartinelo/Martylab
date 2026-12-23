import type { JellyfinMediaItem, JellyfinPlaybackSession } from "@martylab/shared";

export function mediaTitle(item: JellyfinMediaItem): string {
  return item.seriesName ?? item.name;
}

/** « S2E4, Titre de l'épisode » pour une série, l'année pour un film. */
export function mediaDetail(item: JellyfinMediaItem): string {
  const parts = item.seriesName
    ? [item.seasonEpisode, item.name]
    : [item.year !== null ? String(item.year) : null];
  return parts.filter((part) => part !== null).join(", ");
}

export function mediaUrl(jellyfinUrl: string | null, itemId: string): string | null {
  return jellyfinUrl
    ? `${jellyfinUrl}/web/#/details?id=${encodeURIComponent(itemId)}`
    : null;
}

function formatTicks(ticks: number): string {
  const totalMinutes = Math.floor(ticks / 600_000_000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return hours > 0 ? `${hours} h ${String(minutes).padStart(2, "0")}` : `${minutes} min`;
}

export function playbackPosition(session: JellyfinPlaybackSession): string | null {
  if (session.positionTicks === null) {
    return null;
  }
  const position = formatTicks(session.positionTicks);
  return session.durationTicks ? `${position} sur ${formatTicks(session.durationTicks)}` : position;
}
