import type { MatchdayMatch } from "@martylab/shared";
import { PitchLines } from "@/components/matchday/pitch-lines";
import { ExternalButton } from "@/components/universe/external-link";
import { formatDay, formatTime } from "@/lib/format";
import { matchPrediction, matchScore } from "@/lib/matchday";

const teamClass =
  "min-w-0 text-center text-base leading-tight font-semibold tracking-tight text-balance break-words hyphens-auto sm:text-2xl md:text-3xl";

export function FeaturedMatch({
  match,
  personalized,
  matchdayUrl,
}: {
  match: MatchdayMatch;
  personalized: boolean;
  matchdayUrl: string | null;
}) {
  const live = match.status === "live";
  const prediction = personalized ? matchPrediction(match) : null;

  return (
    <section
      aria-label={live ? "Match en cours" : "Prochain match"}
      className="relative overflow-hidden rounded-2xl bg-universe-matchday px-4.5 py-7 text-universe-matchday-foreground md:py-10"
    >
      <PitchLines />
      <div className="relative">
        <p className="text-center text-sm">
          {live ? "En cours" : formatDay(match.kickoffAt)}, {match.competitionName}
        </p>
        <div className="mt-4 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 md:gap-8">
          <h2 className={teamClass}>{match.homeTeam}</h2>
          <p className="text-2xl font-semibold tabular-nums md:text-4xl">
            {live ? (matchScore(match) ?? "–") : formatTime(match.kickoffAt)}
          </p>
          <p className={teamClass}>{match.awayTeam}</p>
        </div>
        {prediction ? (
          <p className="mt-5 text-center">Ton pronostic : {prediction}</p>
        ) : personalized && !match.hasPrediction && !match.isLocked && matchdayUrl ? (
          <div className="mt-5 text-center">
            <ExternalButton tone="light" href={matchdayUrl}>
              Faire mon pronostic
            </ExternalButton>
          </div>
        ) : null}
      </div>
    </section>
  );
}
