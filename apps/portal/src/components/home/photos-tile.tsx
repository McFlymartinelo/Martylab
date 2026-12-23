import { useImmichStatusQuery, useImmichSummaryQuery } from "@/features/immich/use-immich-query";
import { HomeTile, TileNote, TileSkeleton } from "@/components/home/home-tile";
import { plural } from "@/lib/format";
import { cn } from "@/lib/utils";

export function PhotosTile() {
  const statusQuery = useImmichStatusQuery();
  const summaryQuery = useImmichSummaryQuery(statusQuery.data?.anyOnline === true);

  if (statusQuery.isLoading || summaryQuery.isLoading) {
    return <TileSkeleton />;
  }

  const instances = summaryQuery.data?.instances.filter((instance) => instance.available) ?? [];
  if (instances.length === 0) {
    return (
      <HomeTile to="/photos" title="Photos">
        <TileNote>
          {statusQuery.data?.anyConfigured === false
            ? "Immich n'est pas connecté."
            : "Immich ne répond pas."}
        </TileNote>
      </HomeTile>
    );
  }

  const covers = instances
    .flatMap((instance) => instance.albums)
    .filter((album) => album.thumbnailUrl !== null)
    .slice(0, 2);
  const withStats = instances.filter((instance) => instance.stats !== null);
  const total = withStats.reduce((sum, instance) => sum + (instance.stats?.total ?? 0), 0);
  const albumCount = instances.reduce((sum, instance) => sum + instance.albumCount, 0);

  return (
    <HomeTile to="/photos" title="Photos" tone={covers.length === 0 ? "photos" : undefined}>
      <p className={cn("text-sm", covers.length > 0 && "text-muted-foreground")}>
        {withStats.length > 0 ? plural(total, "souvenir") : plural(albumCount, "album")}
      </p>
      {covers.length > 0 ? (
        <span className="mt-auto grid grid-cols-2 gap-2 pt-3">
          {covers.map((album) => (
            <img
              key={album.id}
              src={album.thumbnailUrl ?? undefined}
              alt=""
              loading="lazy"
              className="h-20 w-full rounded-lg bg-muted object-cover last:odd:col-span-2"
            />
          ))}
        </span>
      ) : null}
    </HomeTile>
  );
}
