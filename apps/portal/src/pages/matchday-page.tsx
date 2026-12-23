import type { MatchdayPageResponse } from "@martylab/shared";
import { InlineEmpty } from "@/components/cockpit/feedback";
import { Panel } from "@/components/cockpit/panel";
import { FeaturedMatch } from "@/components/matchday/featured-match";
import { MatchList } from "@/components/matchday/match-list";
import { Standings } from "@/components/matchday/standings";
import { UniverseHeader } from "@/components/universe/universe-header";
import { UniverseStatus } from "@/components/universe/universe-status";
import {
  useMatchdayPageQuery,
  useMatchdayStatusQuery,
} from "@/features/matchday/use-matchday-query";
import { formatIsoDate } from "@/lib/format";
import { splitMatches } from "@/lib/matchday";

function describe(page: MatchdayPageResponse): string {
  const rank =
    page.userRank !== null
      ? `${page.userRank}${page.userRank === 1 ? "er" : "e"} sur ${page.standings.length}`
      : null;
  const pending = page.personalized ? page.pendingPredictions : null;
  const predictions =
    pending === null
      ? null
      : pending === 0
        ? "pronostics à jour"
        : `${pending} pronostic${pending > 1 ? "s" : ""} à faire`;

  return [page.groupName ?? "Matchday", rank, predictions]
    .filter((part) => part !== null)
    .join(", ");
}

function MatchdayContent({ page }: { page: MatchdayPageResponse }) {
  const { featured, today, upcoming } = splitMatches(page);

  return (
    <div className="space-y-3.5">
      {featured ? (
        <FeaturedMatch
          match={featured}
          personalized={page.personalized}
          matchdayUrl={page.matchdayUrl}
        />
      ) : (
        <InlineEmpty title="Aucun match à venir" />
      )}

      <div className="grid items-start gap-3.5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="space-y-3.5">
          {today.length > 0 ? (
            <Panel title="Aujourd'hui">
              <MatchList matches={today} personalized={page.personalized} />
            </Panel>
          ) : null}
          {upcoming.length > 0 ? (
            <Panel title="Prochains matchs">
              <MatchList matches={upcoming} personalized={page.personalized} />
            </Panel>
          ) : null}
          <Panel title="Messages">
            {page.recentMessages.length === 0 ? (
              <p className="text-sm text-muted-foreground">Aucun message récent.</p>
            ) : (
              <ul className="space-y-3.5">
                {page.recentMessages.map((message) => (
                  <li key={message.id} className="flex gap-3">
                    <span
                      className="flex size-8 shrink-0 items-center justify-center rounded-full bg-universe-matchday text-sm font-semibold text-universe-matchday-foreground"
                      aria-hidden="true"
                    >
                      {message.author.charAt(0).toUpperCase()}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="flex flex-wrap items-baseline justify-between gap-x-3">
                        <span className="font-medium">{message.author}</span>
                        <span className="text-xs text-muted-foreground">
                          {formatIsoDate(message.createdAt)}
                        </span>
                      </p>
                      <p className="break-words text-muted-foreground">{message.content}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>

        <Panel title="Classement">
          {page.standings.length === 0 ? (
            <p className="text-sm text-muted-foreground">Le classement est encore vide.</p>
          ) : (
            <Standings page={page} />
          )}
        </Panel>
      </div>
    </div>
  );
}

export function MatchdayPage() {
  const statusQuery = useMatchdayStatusQuery();
  const ready = statusQuery.data?.configured === true && statusQuery.data.online;
  const pageQuery = useMatchdayPageQuery(ready);
  const page = ready && pageQuery.data?.available ? pageQuery.data : null;

  return (
    <div className="space-y-4">
      <UniverseHeader
        title="Matchday"
        description={page ? describe(page) : undefined}
        url={pageQuery.data?.matchdayUrl}
      />
      {page ? (
        <MatchdayContent page={page} />
      ) : (
        <UniverseStatus
          name="Matchday"
          loading={statusQuery.isLoading || pageQuery.isLoading}
          status={statusQuery.data}
          setupHint="Sur le serveur, définis MATCHDAY_URL et MATCHDAY_GROUP_ID."
          accessHint="Vérifie le compte de service Matchday et son accès au groupe."
        />
      )}
    </div>
  );
}
