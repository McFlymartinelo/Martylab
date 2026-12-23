import { useDockerContainersQuery } from "@/features/docker/use-docker-query";
import { useSystemLiveQuery } from "@/features/system/use-system-metrics-query";
import { HomeTile, TileNote, TileSkeleton } from "@/components/home/home-tile";

export function ServerTile() {
  const dockerQuery = useDockerContainersQuery();
  const metricsQuery = useSystemLiveQuery(15_000);

  if (dockerQuery.isLoading || metricsQuery.isLoading) {
    return <TileSkeleton />;
  }

  const containers = dockerQuery.data?.available ? dockerQuery.data.containers : null;
  const metrics = metricsQuery.data;

  if (!containers && !metrics) {
    return (
      <HomeTile to="/system" title="Serveur">
        <TileNote>Les mesures du serveur sont indisponibles.</TileNote>
      </HomeTile>
    );
  }

  const running = containers?.filter((container) => container.state === "running").length ?? 0;

  return (
    <HomeTile to="/system" title="Serveur" tone="server">
      <p className="mt-1.5 text-2xl leading-tight font-semibold tracking-tight">
        {containers
          ? `${running} service${running > 1 ? "s" : ""} sur ${containers.length}`
          : "Docker indisponible"}
      </p>
      {metrics ? (
        <>
          <p className="mt-1 text-sm">
            Processeur {Math.round(metrics.cpu.usagePercent)} %, mémoire{" "}
            {Math.round(metrics.memory.usagePercent)} %
          </p>
          <p className="mt-auto pt-3 font-semibold">
            Disque à {Math.round(metrics.storage.usagePercent)} %
          </p>
        </>
      ) : (
        <p className="mt-1 text-sm">Mesures indisponibles</p>
      )}
    </HomeTile>
  );
}
