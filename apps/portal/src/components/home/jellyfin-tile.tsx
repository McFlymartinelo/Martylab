import { useState } from "react";
import { Link } from "react-router-dom";
import type { JellyfinMediaItem } from "@martylab/shared";
import {
  useJellyfinStatusQuery,
  useJellyfinSummaryQuery,
} from "@/features/jellyfin/use-jellyfin-query";
import { HomeTile, TileNote, tileFocus, TileSkeleton } from "@/components/home/home-tile";
import { cn } from "@/lib/utils";

const tileSize = "min-h-44 md:min-h-64";

function MediaTile({ item, resume }: { item: JellyfinMediaItem; resume: boolean }) {
  const [imageFailed, setImageFailed] = useState(false);
  const title = item.seriesName ?? item.name;
  const detail = [
    item.seriesName ? (item.seasonEpisode ?? item.name) : null,
    resume && item.playedPercent !== null ? `Vu à ${Math.round(item.playedPercent)} %` : null,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <Link
      to="/jellyfin"
      className={cn(
        "relative flex items-end overflow-hidden rounded-2xl bg-universe-jellyfin p-4.5 text-white",
        tileSize,
        tileFocus,
      )}
    >
      {item.imageUrl && !imageFailed ? (
        <img
          src={item.imageUrl}
          alt=""
          className="absolute inset-0 size-full object-cover object-[50%_25%]"
          onError={() => setImageFailed(true)}
        />
      ) : null}
      <span
        className="absolute inset-0 bg-linear-to-t from-black/85 via-black/40 to-transparent"
        aria-hidden="true"
      />
      <span className="relative block w-full min-w-0">
        <span className="block text-sm">{resume ? "Reprendre" : "Ajouté récemment"}</span>
        <span className="block truncate text-2xl leading-tight font-semibold tracking-tight">
          {title}
        </span>
        {detail ? <span className="block truncate text-sm">{detail}</span> : null}
        {resume && item.playedPercent !== null ? (
          <span className="mt-2.5 block h-2 max-w-72 overflow-hidden rounded-full bg-white/30">
            <span
              className="block h-full rounded-full bg-white"
              style={{ width: `${Math.min(100, item.playedPercent)}%` }}
            />
          </span>
        ) : null}
      </span>
    </Link>
  );
}

export function JellyfinTile() {
  const statusQuery = useJellyfinStatusQuery();
  const summaryQuery = useJellyfinSummaryQuery(statusQuery.data?.online === true);

  if (statusQuery.isLoading || summaryQuery.isLoading) {
    return <TileSkeleton className={tileSize} />;
  }

  const summary = summaryQuery.data?.available ? summaryQuery.data : null;
  const resumeItem = summary?.resumeItems[0];
  const item = resumeItem ?? summary?.latestItems[0];

  if (item) {
    return <MediaTile key={item.id} item={item} resume={resumeItem !== undefined} />;
  }

  return (
    <HomeTile to="/jellyfin" title="Jellyfin" className={tileSize}>
      <TileNote>
        {summary
          ? "Rien à reprendre pour le moment."
          : statusQuery.data?.configured === false
            ? "Jellyfin n'est pas connecté."
            : "Jellyfin ne répond pas."}
      </TileNote>
    </HomeTile>
  );
}
