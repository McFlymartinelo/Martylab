import type { ImmichAlbumSummary } from "@martylab/shared";
import { Images } from "lucide-react";
import { tileFocus } from "@/components/home/home-tile";
import { ExternalLink } from "@/components/universe/external-link";
import { RemoteImage } from "@/components/universe/remote-image";
import { albumDetail } from "@/lib/immich";

export function ImmichAlbumCard({
  album,
  href,
}: {
  album: ImmichAlbumSummary;
  href: string | null;
}) {
  const content = (
    <>
      <span className="block aspect-4/3 overflow-hidden rounded-xl bg-card">
        <RemoteImage
          src={album.thumbnailUrl}
          className="size-full object-cover transition-[filter] group-hover:brightness-[1.06]"
          fallback={
            <span className="flex size-full items-center justify-center text-muted-foreground">
              <Images className="size-7" aria-hidden="true" />
            </span>
          }
        />
      </span>
      <span className="mt-2 line-clamp-2 font-medium break-words">{album.name}</span>
      <span className="block text-sm text-muted-foreground">{albumDetail(album)}</span>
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
