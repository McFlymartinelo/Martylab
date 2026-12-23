import { formatRate } from "@/lib/format";

/** Une barre par mesure, sur une échelle fixe de 0 à 100 % pour ne pas dramatiser. */
export function CpuHistory({ values }: { values: number[] }) {
  if (values.length < 2) {
    return <p className="text-sm text-muted-foreground">Premières mesures en cours…</p>;
  }

  const max = Math.max(...values);

  return (
    <>
      <div
        className="flex h-28 items-end gap-1 text-universe-server dark:text-info"
        role="img"
        aria-label={`Processeur entre ${formatRate(Math.min(...values))} et ${formatRate(max)} % sur les ${values.length} dernières mesures`}
      >
        {values.map((value, index) => (
          <span
            // Fenêtre glissante sans identifiant : la position est la seule clé.
            key={index}
            className="min-h-0.5 flex-1 rounded-t-sm bg-current"
            style={{ height: `${Math.min(100, Math.max(0, value))}%` }}
          />
        ))}
      </div>
      <p className="mt-2 text-sm text-muted-foreground">
        Pic à {formatRate(max)} %. La hauteur du cadre représente 100 %.
      </p>
    </>
  );
}
