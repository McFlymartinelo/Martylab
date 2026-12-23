import type { ImmichAlbumSummary } from "@martylab/shared";
import { plural } from "@/lib/format";

export function albumDetail(album: ImmichAlbumSummary): string {
  return `${plural(album.assetCount, "élément")}${album.shared ? ", partagé" : ""}`;
}

export function albumUrl(immichUrl: string | null, albumId: string): string | null {
  return immichUrl ? `${immichUrl}/albums/${encodeURIComponent(albumId)}` : null;
}
