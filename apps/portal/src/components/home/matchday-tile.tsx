import {
  useMatchdayStatusQuery,
  useMatchdaySummaryQuery,
} from "@/features/matchday/use-matchday-query";
import { HomeTile, TileNote, TileSkeleton } from "@/components/home/home-tile";
import { formatKickoff } from "@/lib/format";

function PitchLines() {
  return (
    <svg
      className="absolute inset-0 size-full opacity-20"
      viewBox="0 0 400 200"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <g fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M200 0v200M0 45h55v110H0M400 45h-55v110h55" />
        <circle cx="200" cy="100" r="42" />
      </g>
    </svg>
  );
}

function predictionsLabel(count: number): string {
  if (count === 0) return "Pronostics à jour";
  return count === 1 ? "1 pronostic à faire" : `${count} pronostics à faire`;
}

export function MatchdayTile() {
  const statusQuery = useMatchdayStatusQuery();
  const summaryQuery = useMatchdaySummaryQuery(statusQuery.data?.online === true);

  if (statusQuery.isLoading || summaryQuery.isLoading) {
    return <TileSkeleton />;
  }

  const summary = summaryQuery.data?.available ? summaryQuery.data : null;
  if (!summary) {
    return (
      <HomeTile to="/matchday" title="Matchday">
        <TileNote>
          {statusQuery.data?.configured === false
            ? "Matchday n'est pas connecté."
            : "Matchday ne répond pas."}
        </TileNote>
      </HomeTile>
    );
  }

  const match = summary.upcomingMatches[0];

  return (
    <HomeTile to="/matchday" title="Matchday" tone="matchday">
      <PitchLines />
      <div className="relative flex flex-1 flex-col">
        {match ? (
          <>
            <p className="mt-1.5 text-2xl leading-tight font-semibold tracking-tight">
              {match.homeTeam} – {match.awayTeam}
            </p>
            <p className="mt-1 text-sm">{formatKickoff(match.kickoffAt)}</p>
          </>
        ) : (
          <p className="mt-1.5 text-sm">Aucun match à venir</p>
        )}
        {summary.personalized && summary.pendingPredictions !== null ? (
          <p className="mt-auto pt-3 font-semibold">
            {predictionsLabel(summary.pendingPredictions)}
          </p>
        ) : null}
      </div>
    </HomeTile>
  );
}
