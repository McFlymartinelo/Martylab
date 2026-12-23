import {
  useOrionClimateQuery,
  useOrionLightsQuery,
  useOrionStatusQuery,
} from "@/features/orion/use-orion-query";
import { HomeTile, TileNote, TileSkeleton } from "@/components/home/home-tile";
import { formatHumidity } from "@/lib/format";

function degrees(value: number | null): string {
  return value === null
    ? "—"
    : `${value.toLocaleString("fr-FR", { maximumFractionDigits: 1 })}°`;
}

function lightsLabel(count: number): string {
  if (count === 0) return "Tout est éteint";
  return count === 1 ? "1 lumière allumée" : `${count} lumières allumées`;
}

export function HouseTile() {
  const statusQuery = useOrionStatusQuery();
  const online = statusQuery.data?.online === true;
  const climateQuery = useOrionClimateQuery(online);
  const lightsQuery = useOrionLightsQuery(online);

  if (statusQuery.isLoading || climateQuery.isLoading) {
    return <TileSkeleton />;
  }

  const climate = climateQuery.data?.available ? climateQuery.data : null;
  const lights = lightsQuery.data?.available ? lightsQuery.data.lights : null;

  if (!climate && !lights) {
    return (
      <HomeTile to="/house" title="Maison">
        <TileNote>
          {statusQuery.data?.configured === false
            ? "Orion n'est pas connecté."
            : "Orion ne répond pas."}
        </TileNote>
      </HomeTile>
    );
  }

  return (
    <HomeTile to="/house" title="Maison" tone="home">
      {climate ? (
        <>
          <p className="mt-1.5 text-5xl leading-none font-semibold tracking-tighter tabular-nums">
            {degrees(climate.indoor.temperatureCelsius)}
          </p>
          <p className="mt-2 text-sm">
            {degrees(climate.outdoor.temperatureCelsius)} dehors, humidité{" "}
            {formatHumidity(climate.indoor.humidityPercent)}
          </p>
        </>
      ) : (
        <p className="mt-1.5 text-sm">Température indisponible</p>
      )}
      {lights ? (
        <p className="mt-auto pt-3 font-semibold">
          {lightsLabel(lights.filter((light) => light.on).length)}
        </p>
      ) : null}
    </HomeTile>
  );
}
