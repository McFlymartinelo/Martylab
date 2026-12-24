import { useState } from "react";
import type { MatchdayMatch } from "@martylab/shared";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatKickoff } from "@/lib/format";
import { matchPrediction, matchScore } from "@/lib/matchday";

const INITIAL_COUNT = 6;

function MatchBadge({ match, personalized }: { match: MatchdayMatch; personalized: boolean }) {
  if (match.status === "live") return <Badge variant="destructive">En cours</Badge>;
  if (match.status === "finished") return <Badge variant="outline">Terminé</Badge>;
  if (match.status === "cancelled") return <Badge variant="outline">Annulé</Badge>;
  // Sans compte Matchday relié, les pronostics lus sont ceux du compte de service.
  if (!personalized) return null;
  if (match.hasPrediction) return <Badge variant="success">Pronostiqué</Badge>;
  return match.isLocked ? (
    <Badge variant="outline">Sans pronostic</Badge>
  ) : (
    <Badge variant="warn">À faire</Badge>
  );
}

function MatchRow({ match, personalized }: { match: MatchdayMatch; personalized: boolean }) {
  const score = matchScore(match);
  const prediction = personalized ? matchPrediction(match) : null;

  return (
    <li className="flex items-center gap-3 py-2.5">
      <div className="min-w-0 flex-1">
        <p className="font-medium text-pretty">
          {match.homeTeam} – {match.awayTeam}
        </p>
        <p className="text-sm text-muted-foreground">
          {formatKickoff(match.kickoffAt)}, {match.competitionName}
          {prediction ? <>. Ton pronostic : {prediction}</> : null}
        </p>
      </div>
      {score ? <p className="shrink-0 font-semibold tabular-nums">{score}</p> : null}
      <MatchBadge match={match} personalized={personalized} />
    </li>
  );
}

export function MatchList({
  matches,
  personalized,
}: {
  matches: MatchdayMatch[];
  personalized: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const visible = expanded ? matches : matches.slice(0, INITIAL_COUNT);

  return (
    <>
      <ul className="divide-y divide-border">
        {visible.map((match) => (
          <MatchRow key={match.id} match={match} personalized={personalized} />
        ))}
      </ul>
      {matches.length > INITIAL_COUNT ? (
        <Button
          variant="outline"
          className="mt-2 h-11 w-full rounded-xl md:h-10"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? "Réduire" : `Voir les ${matches.length} matchs`}
        </Button>
      ) : null}
    </>
  );
}
