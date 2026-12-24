import { useState } from "react";
import type { ImmichInstanceId, ImmichInstanceSummary } from "@martylab/shared";
import { InlineEmpty } from "@/components/cockpit/feedback";
import { PageTab, PageTabsList } from "@/components/cockpit/page-tabs";
import { ImmichAlbumCard } from "@/components/immich/immich-album-card";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { ExternalButton } from "@/components/universe/external-link";
import { RemoteImage } from "@/components/universe/remote-image";
import { UniverseHeader } from "@/components/universe/universe-header";
import { UniverseHero } from "@/components/universe/universe-hero";
import { UniverseStatus } from "@/components/universe/universe-status";
import { useImmichPageQuery, useImmichStatusQuery } from "@/features/immich/use-immich-query";
import { plural } from "@/lib/format";
import { albumDetail, albumUrl } from "@/lib/immich";

const tabLabel: Record<ImmichInstanceId, string> = {
  photos: "Personnelles",
  photosshared: "Partagées",
};

const envPrefix: Record<ImmichInstanceId, string> = {
  photos: "PHOTOS",
  photosshared: "PHOTOSSHARED",
};

function Library({ library }: { library: ImmichInstanceSummary }) {
  const [featured, ...others] = library.albums;

  if (!featured) {
    return (
      <InlineEmpty
        title="Aucun album"
        description="Les albums créés dans Immich apparaîtront ici."
      />
    );
  }

  const featuredUrl = albumUrl(library.immichUrl, featured.id);

  return (
    <div className="space-y-5">
      <UniverseHero
        tone="photos"
        image={
          <RemoteImage
            eager
            src={featured.thumbnailUrl ? `${featured.thumbnailUrl}?size=preview` : null}
            className="absolute inset-0 size-full object-cover"
          />
        }
      >
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm">Dernier album créé</p>
            <h2 className="line-clamp-2 text-2xl leading-tight font-semibold tracking-tight break-words md:text-3xl">
              {featured.name}
            </h2>
            <p>{albumDetail(featured)}</p>
          </div>
          {featuredUrl ? (
            <ExternalButton tone="light" href={featuredUrl}>
              Voir l&apos;album
            </ExternalButton>
          ) : null}
        </div>
      </UniverseHero>

      {others.length > 0 ? (
        <section className="space-y-3">
          <h2 className="text-base font-semibold tracking-normal">Autres albums récents</h2>
          <ul className="grid grid-cols-2 gap-x-3.5 gap-y-5 md:grid-cols-3 lg:grid-cols-4">
            {others.map((album) => (
              <li key={album.id}>
                <ImmichAlbumCard album={album} href={albumUrl(library.immichUrl, album.id)} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}

export function PhotosPage() {
  const statusQuery = useImmichStatusQuery();
  const pageQuery = useImmichPageQuery(statusQuery.data?.anyOnline === true);
  const [selectedId, setSelectedId] = useState<ImmichInstanceId | null>(null);

  const instances = statusQuery.data?.instances.filter((instance) => instance.configured) ?? [];
  const status = instances.find((instance) => instance.id === selectedId) ?? instances[0];
  const summary = pageQuery.data?.instances.find((instance) => instance.id === status?.id);
  const library = status?.online && summary?.available ? summary : null;
  const prefix = status ? envPrefix[status.id] : "PHOTOS";

  const content = library ? (
    <Library library={library} />
  ) : (
    <UniverseStatus
      name="Immich"
      loading={statusQuery.isLoading || (status?.online === true && pageQuery.isLoading)}
      status={statusQuery.data && (status ?? { configured: false, online: false })}
      setupHint="Sur le serveur, définis PHOTOS_URL et PHOTOS_API_KEY, ou PHOTOSSHARED_URL et PHOTOSSHARED_API_KEY."
      accessHint={`Vérifie la clé ${prefix}_API_KEY et ses droits dans Immich.`}
    />
  );

  return (
    <div className="space-y-4">
      <UniverseHeader
        title="Photos"
        description={
          library?.stats
            ? `${plural(library.stats.images, "photo")}, ${plural(library.stats.videos, "vidéo")}`
            : undefined
        }
        url={status?.immichUrl}
        openLabel="Ouvrir Immich"
      />
      {status && instances.length > 1 ? (
        <Tabs
          value={status.id}
          onValueChange={(value) => setSelectedId(value as ImmichInstanceId)}
          className="min-w-0 gap-3.5"
        >
          <PageTabsList aria-label="Bibliothèques">
            {instances.map((instance) => (
              <PageTab key={instance.id} value={instance.id}>
                {tabLabel[instance.id]}
              </PageTab>
            ))}
          </PageTabsList>
          <TabsContent key={status.id} value={status.id}>
            {content}
          </TabsContent>
        </Tabs>
      ) : (
        content
      )}
    </div>
  );
}
