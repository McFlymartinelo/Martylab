import type { MatchdayPageResponse } from "@martylab/shared";
import { cn } from "@/lib/utils";

export function Standings({ page }: { page: MatchdayPageResponse }) {
  const mine = page.standings.filter(
    (entry) => entry.rank === page.userRank && entry.totalPoints === page.userTotalPoints,
  );
  // En cas d'égalité parfaite, on ne devine pas quelle ligne est la bonne.
  const me = mine.length === 1 ? mine[0] : undefined;

  return (
    <ol className="divide-y divide-border">
      {page.standings.map((entry, index) => (
        <li
          key={`${index}-${entry.displayName}`}
          className={cn("flex items-center gap-3 py-2.5", entry === me && "font-semibold text-success")}
        >
          <span className="w-6 shrink-0 tabular-nums">{entry.rank}</span>
          <span className="min-w-0 flex-1 truncate">
            {entry.displayName}
            {entry === me ? " (toi)" : ""}
          </span>
          <span className="shrink-0 tabular-nums">{entry.totalPoints} pts</span>
        </li>
      ))}
    </ol>
  );
}
