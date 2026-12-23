import type { JellyfinMediaItem } from "@martylab/shared";
import { Film } from "lucide-react";
import { tileFocus } from "@/components/home/home-tile";
import { WatchProgress } from "@/components/jellyfin/watch-progress";
import { ExternalLink } from "@/components/universe/external-link";
import { RemoteImage } from "@/components/universe/remote-image";
import { mediaDetail, mediaTitle, mediaUrl } from "@/lib/jellyfin";

function Poster({
  item,
  href,
  progress,
}: {
  item: JellyfinMediaItem;
  href: string | null;
  progress: boolean;
}) {
  const percent = progress ? item.playedPercent : null;
  const detail = percent !== null ? `Vu à ${Math.round(percent)} %` : mediaDetail(item);
  const content = (
    <>
      <span className="relative block aspect-2/3 overflow-hidden rounded-xl bg-universe-jellyfin text-universe-jellyfin-foreground">
        <RemoteImage
          src={item.imageUrl}
          className="size-full object-cover transition-[filter] group-hover:brightness-110"
          fallback={
            <span className="flex size-full items-center justify-center">
              <Film className="size-7 opacity-70" aria-hidden="true" />
            </span>
          }
        />
        {percent !== null ? (
          <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/80 to-transparent p-2 pt-6">
            <WatchProgress percent={percent} />
          </span>
        ) : null}
      </span>
      <span className="mt-2 block truncate text-sm font-medium">{mediaTitle(item)}</span>
      {detail ? (
        <span className="block truncate text-sm text-muted-foreground">{detail}</span>
      ) : null}
    </>
  );

  return href ? (
    <ExternalLink href={href} className={`group block rounded-xl ${tileFocus}`}>
      {content}
    </ExternalLink>
  ) : (
    <div>{content}</div>
  );
}

export function PosterGrid({
  items,
  jellyfinUrl,
  progress = false,
  emptyLabel,
}: {
  items: JellyfinMediaItem[];
  jellyfinUrl: string | null;
  progress?: boolean;
  emptyLabel: string;
}) {
  if (items.length === 0) {
    return <p className="py-4 text-muted-foreground">{emptyLabel}</p>;
  }

  return (
    <ul className="grid grid-cols-3 gap-x-3 gap-y-4 sm:grid-cols-4 lg:grid-cols-6">
      {items.map((item) => (
        <li key={item.id} className="min-w-0">
          <Poster item={item} href={mediaUrl(jellyfinUrl, item.id)} progress={progress} />
        </li>
      ))}
    </ul>
  );
}
