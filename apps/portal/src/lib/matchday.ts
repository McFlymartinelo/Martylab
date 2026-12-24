import type { MatchdayMatch, MatchdayPageResponse } from "@martylab/shared";

export interface MatchSections {
  featured: MatchdayMatch | null;
  today: MatchdayMatch[];
  upcoming: MatchdayMatch[];
}

const byKickoff = (a: MatchdayMatch, b: MatchdayMatch) =>
  Date.parse(a.kickoffAt) - Date.parse(b.kickoffAt);

/** Met en avant le match en cours, sinon le prochain, sans doublon ailleurs. */
export function splitMatches(page: MatchdayPageResponse): MatchSections {
  const today = [...page.todayMatches].sort(byKickoff);
  const upcoming = [...page.upcomingMatches].sort(byKickoff);
  const featured =
    today.find((match) => match.status === "live") ??
    upcoming.find((match) => match.status !== "cancelled" && match.status !== "finished") ??
    null;
  const todayIds = new Set(today.map((match) => match.id));

  return {
    featured,
    today: today.filter((match) => match.id !== featured?.id),
    upcoming: upcoming.filter(
      (match) => match.id !== featured?.id && !todayIds.has(match.id),
    ),
  };
}

export function matchScore(match: MatchdayMatch): string | null {
  return match.actualHome !== null && match.actualAway !== null
    ? `${match.actualHome} – ${match.actualAway}`
    : null;
}

export function matchPrediction(match: MatchdayMatch): string | null {
  return match.predictionHome !== null && match.predictionAway !== null
    ? `${match.predictionHome} – ${match.predictionAway}`
    : null;
}
