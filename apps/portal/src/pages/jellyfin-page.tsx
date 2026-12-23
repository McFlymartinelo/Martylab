import type { JellyfinPageResponse } from "@martylab/shared";
import { InlineEmpty } from "@/components/cockpit/feedback";
import { PageTab, PageTabsList } from "@/components/cockpit/page-tabs";
import { Panel } from "@/components/cockpit/panel";
import { MediaHero } from "@/components/jellyfin/media-hero";
import { PosterGrid } from "@/components/jellyfin/poster-grid";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { UniverseHeader } from "@/components/universe/universe-header";
import { UniverseStatus } from "@/components/universe/universe-status";
import {
  useJellyfinPageQuery,
  useJellyfinStatusQuery,
} from "@/features/jellyfin/use-jellyfin-query";
import { plural } from "@/lib/format";
import { playbackPosition } from "@/lib/jellyfin";

function JellyfinContent({ page }: { page: JellyfinPageResponse }) {
  const [resumeItem, ...otherResumeItems] = page.resumeItems;
  const featured = resumeItem ?? page.latestItems[0];

  return (
    <div className="space-y-5">
      {featured ? (
        <MediaHero
          item={featured}
          resume={resumeItem !== undefined}
          jellyfinUrl={page.jellyfinUrl}
        />
      ) : (
        <InlineEmpty title="Rien à regarder pour l'instant" />
      )}

      {otherResumeItems.length > 0 ? (
        <section className="space-y-3">
          <h2 className="text-base font-semibold tracking-normal">Aussi en cours</h2>
          <PosterGrid
            progress
            items={otherResumeItems}
            jellyfinUrl={page.jellyfinUrl}
            emptyLabel=""
          />
        </section>
      ) : null}

      <Tabs defaultValue="latest" className="min-w-0 gap-3.5">
        <PageTabsList aria-label="Catalogue">
          <PageTab value="latest">Ajouts récents</PageTab>
          <PageTab value="movies">Films</PageTab>
          <PageTab value="series">Séries</PageTab>
        </PageTabsList>
        <TabsContent value="latest">
          <PosterGrid
            items={page.latestItems}
            jellyfinUrl={page.jellyfinUrl}
            emptyLabel="Aucun ajout récent."
          />
        </TabsContent>
        <TabsContent value="movies">
          <PosterGrid
            items={page.movies}
            jellyfinUrl={page.jellyfinUrl}
            emptyLabel="Aucun film."
          />
        </TabsContent>
        <TabsContent value="series">
          <PosterGrid
            items={page.series}
            jellyfinUrl={page.jellyfinUrl}
            emptyLabel="Aucune série."
          />
        </TabsContent>
      </Tabs>

      <div className="grid items-start gap-3.5 lg:grid-cols-2">
        <Panel title="En lecture maintenant">
          {page.sessions.length === 0 ? (
            <p className="text-sm text-muted-foreground">Personne ne regarde en ce moment.</p>
          ) : (
            <ul className="divide-y divide-border">
              {page.sessions.map((session) => (
                <li key={session.id} className="flex items-center gap-3 py-2.5">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{session.itemName ?? "Titre inconnu"}</p>
                    <p className="text-sm text-muted-foreground">
                      {[session.userName, session.client, playbackPosition(session)]
                        .filter(Boolean)
                        .join(", ")}
                    </p>
                  </div>
                  <Badge variant={session.isPaused ? "outline" : "success"}>
                    {session.isPaused ? "En pause" : "En lecture"}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Bibliothèques">
          {page.libraries.length === 0 ? (
            <p className="text-sm text-muted-foreground">Aucune bibliothèque visible.</p>
          ) : (
            <ul className="divide-y divide-border">
              {page.libraries.map((library) => (
                <li key={library.id} className="flex justify-between gap-3 py-2.5">
                  <span className="min-w-0 truncate font-medium">{library.name}</span>
                  {library.itemCount !== null ? (
                    <span className="shrink-0 text-muted-foreground tabular-nums">
                      {plural(library.itemCount, "élément")}
                    </span>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}

export function JellyfinPage() {
  const statusQuery = useJellyfinStatusQuery();
  const status = statusQuery.data;
  const ready = status?.configured === true && status.online;
  const pageQuery = useJellyfinPageQuery(ready);
  const page = ready && pageQuery.data?.available ? pageQuery.data : null;

  return (
    <div className="space-y-4">
      <UniverseHeader
        title="Jellyfin"
        description={
          page
            ? `En ligne${page.sessions.length > 0 ? `, ${plural(page.sessions.length, "lecture")} en cours` : ""}`
            : undefined
        }
        url={status?.jellyfinUrl}
      />
      {page ? (
        <JellyfinContent page={page} />
      ) : (
        <UniverseStatus
          name="Jellyfin"
          loading={statusQuery.isLoading || pageQuery.isLoading}
          status={status}
          setupHint="Sur le serveur, définis JELLYFIN_URL et JELLYFIN_API_KEY."
          accessHint="Vérifie JELLYFIN_API_KEY et JELLYFIN_USER_ID."
        />
      )}
    </div>
  );
}
