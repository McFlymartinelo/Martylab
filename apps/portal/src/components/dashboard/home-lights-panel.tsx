import { Lightbulb } from "lucide-react";
import { useAuthQuery } from "@/features/auth/use-auth-query";
import {
  useOrionLightMutation,
  useOrionLightsQuery,
  useOrionStatusQuery,
} from "@/features/orion/use-orion-query";
import { hasMinRole } from "@/lib/permissions";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function HomeLightsPanel() {
  const authQuery = useAuthQuery();
  const statusQuery = useOrionStatusQuery();
  const lightsQuery = useOrionLightsQuery(statusQuery.data?.online === true);
  const lightMutation = useOrionLightMutation();

  const role = authQuery.data?.user?.role;
  const canControl = role ? hasMinRole(role, "user") : false;
  const configured = statusQuery.data?.configured ?? false;
  const online = statusQuery.data?.online ?? false;

  if (!configured || !online) {
    return null;
  }

  if (lightsQuery.isLoading) {
    return (
      <Card>
        <CardContent className="py-6 text-sm text-muted-foreground">
          Chargement des lumières…
        </CardContent>
      </Card>
    );
  }

  const lights = lightsQuery.data;

  if (!lights?.available) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Lumières</CardTitle>
          <CardDescription>
            Hue indisponible via Orion (bridge non configuré ou hors ligne).
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  if (lights.lights.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Lumières</CardTitle>
          <CardDescription>Aucun luminaire Hue détecté sur le bridge.</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const onCount = lights.lights.filter((light) => light.on).length;

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-medium text-muted-foreground">Lumières</h2>
          <p className="text-xs text-muted-foreground">
            Philips Hue · {onCount}/{lights.lights.length} allumée
            {onCount > 1 ? "s" : ""}
          </p>
        </div>
        {!canControl ? (
          <Badge variant="outline">Lecture seule</Badge>
        ) : null}
      </div>

      {lightMutation.isError ? (
        <p className="text-sm text-destructive" role="alert">
          La commande n&apos;est pas passée. Réessaie dans un instant.
        </p>
      ) : null}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {lights.lights.map((light) => (
          <button
            key={light.id}
            type="button"
            aria-pressed={light.on}
            disabled={!canControl || !light.reachable || lightMutation.isPending}
            className={cn(
              "flex min-h-30 flex-col items-start justify-between gap-5 rounded-2xl p-4 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
              light.on
                ? "bg-universe-home text-universe-home-foreground"
                : "bg-card text-card-foreground",
              !light.reachable && "opacity-60",
            )}
            onClick={() =>
              lightMutation.mutate({ lightId: light.id, body: { on: !light.on } })
            }
          >
            <Lightbulb className="size-6" aria-hidden="true" />
            <span className="w-full min-w-0">
              <span className="block truncate font-semibold">{light.name}</span>
              <span className={cn("block text-sm", !light.on && "text-muted-foreground")}>
                {!light.reachable
                  ? "Hors ligne"
                  : !light.on
                    ? "Éteinte"
                    : light.brightness !== null
                      ? `Allumée, ${light.brightness} %`
                      : "Allumée"}
              </span>
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
