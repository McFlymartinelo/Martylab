import type { JellyfinMediaItem } from "@martylab/shared";
import { WatchProgress } from "@/components/jellyfin/watch-progress";
import { ExternalButton } from "@/components/universe/external-link";
import { RemoteImage } from "@/components/universe/remote-image";
import { UniverseHero } from "@/components/universe/universe-hero";
import { mediaDetail, mediaTitle, mediaUrl } from "@/lib/jellyfin";

export function MediaHero({
  item,
  resume,
  jellyfinUrl,
}: {
  item: JellyfinMediaItem;
  resume: boolean;
  jellyfinUrl: string | null;
}) {
  const href = mediaUrl(jellyfinUrl, item.id);
  const percent = resume ? item.playedPercent : null;
  const detail = [mediaDetail(item), percent !== null ? `vu à ${Math.round(percent)} %` : ""]
    .filter(Boolean)
    .join(", ");

  return (
    <UniverseHero
      tone="jellyfin"
      image={
        <RemoteImage
          eager
          src={item.backdropUrl}
          className="absolute inset-0 size-full object-cover object-[50%_25%]"
          fallback={
            <RemoteImage
              eager
              src={item.imageUrl}
              className="absolute inset-y-0 right-0 h-full w-1/2 object-cover object-[50%_25%] mask-l-from-40% md:w-1/3"
            />
          }
        />
      }
    >
      <p className="text-sm">{resume ? "Reprendre" : "Ajouté récemment"}</p>
      <h2 className="line-clamp-2 text-2xl leading-tight font-semibold tracking-tight break-words md:text-4xl">
        {mediaTitle(item)}
      </h2>
      {detail ? <p className="truncate">{detail}</p> : null}
      {percent !== null ? (
        <div className="mt-2.5 max-w-72">
          <WatchProgress percent={percent} />
        </div>
      ) : null}
      {href ? (
        <ExternalButton tone="light" href={href} className="mt-3.5">
          {resume ? "Reprendre dans Jellyfin" : "Voir dans Jellyfin"}
        </ExternalButton>
      ) : null}
    </UniverseHero>
  );
}
