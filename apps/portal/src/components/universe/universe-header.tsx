import { PageHeader } from "@/components/cockpit/page-header";
import { ExternalButton } from "@/components/universe/external-link";

export function UniverseHeader({
  title,
  description,
  url,
  openLabel = `Ouvrir ${title}`,
}: {
  title: string;
  description?: string;
  url: string | null | undefined;
  openLabel?: string;
}) {
  return (
    <PageHeader
      className="flex-row items-center justify-between"
      title={<span className="max-md:sr-only">{title}</span>}
      description={description}
      actions={
        url ? (
          <ExternalButton href={url} aria-label={`${openLabel} (nouvel onglet)`}>
            Ouvrir
          </ExternalButton>
        ) : undefined
      }
    />
  );
}
