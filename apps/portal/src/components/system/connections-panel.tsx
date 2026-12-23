import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import type { NasStatusResponse } from "@martylab/shared";
import { useCloudflareStatusQuery } from "@/features/cloudflare/use-cloudflare-query";
import { useDockerContainersQuery } from "@/features/docker/use-docker-query";
import { useNasStatusQuery } from "@/features/nas/use-nas-query";
import {
  usePortainerOverviewQuery,
  usePortainerStatusQuery,
} from "@/features/portainer/use-portainer-query";
import { Panel } from "@/components/cockpit/panel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatBytes, formatRate, plural } from "@/lib/format";

interface ConnectorQuery {
  isError: boolean;
  data?: { configured: boolean; online: boolean } | undefined;
}

function ConnectorBadge({ query }: { query: ConnectorQuery }) {
  if (!query.data) {
    return (
      <Badge variant="outline">{query.isError ? "Indisponible" : "Vérification…"}</Badge>
    );
  }
  if (!query.data.configured) return <Badge variant="outline">Pas configuré</Badge>;
  return query.data.online ? (
    <Badge variant="success">En ligne</Badge>
  ) : (
    <Badge variant="destructive">Hors ligne</Badge>
  );
}

function ConnectionRow({
  name,
  detail,
  end,
}: {
  name: string;
  detail?: ReactNode;
  end: ReactNode;
}) {
  return (
    <li className="flex min-h-12 items-center justify-between gap-3 py-2">
      <div className="min-w-0">
        <p className="font-medium">{name}</p>
        {detail ? (
          <div className="text-sm break-words text-muted-foreground">{detail}</div>
        ) : null}
      </div>
      <div className="shrink-0">{end}</div>
    </li>
  );
}

function describeNas(nas: NasStatusResponse): ReactNode {
  const facts = [
    nas.cpuUsagePercent !== null ? `Processeur ${formatRate(nas.cpuUsagePercent)} %` : null,
    nas.ramUsagePercent !== null ? `mémoire ${formatRate(nas.ramUsagePercent)} %` : null,
    nas.cpuTemperatureCelsius !== null ? `${formatRate(nas.cpuTemperatureCelsius)} °C` : null,
    nas.disks.length > 0 ? plural(nas.disks.length, "disque") : null,
  ].filter((fact) => fact !== null);

  return (
    <>
      {facts.length > 0 ? <p>{facts.join(", ")}</p> : null}
      {nas.storagePools.map((pool) => (
        <p key={pool.name}>
          {pool.label ?? pool.name} : {formatBytes(pool.usedBytes)} sur{" "}
          {formatBytes(pool.totalBytes)}
        </p>
      ))}
    </>
  );
}

export function ConnectionsPanel() {
  const dockerQuery = useDockerContainersQuery();
  const cloudflareQuery = useCloudflareStatusQuery();
  const nasQuery = useNasStatusQuery();
  const portainerQuery = usePortainerStatusQuery();
  const portainerOverview = usePortainerOverviewQuery(
    portainerQuery.data?.configured === true,
  ).data;

  const containers = dockerQuery.data?.available ? dockerQuery.data.containers : null;
  const cloudflare = cloudflareQuery.data;
  const nas = nasQuery.data;
  const portainer = portainerQuery.data;
  const offlineHosts = cloudflare?.hostnames.filter((entry) => !entry.online).length ?? 0;

  let cloudflareDetail: string | undefined;
  if (cloudflare?.configured) {
    cloudflareDetail = [
      cloudflare.activeConnections !== null
        ? plural(cloudflare.activeConnections, "connexion active", "connexions actives")
        : null,
      offlineHosts > 0
        ? plural(offlineHosts, "domaine injoignable", "domaines injoignables")
        : null,
    ]
      .filter((part) => part !== null)
      .join(", ");
  } else if (cloudflare) {
    cloudflareDetail = "À définir : CLOUDFLARE_API_TOKEN et CLOUDFLARE_ACCOUNT_ID";
  }

  let portainerDetail: string | undefined;
  if (portainer && !portainer.configured) {
    portainerDetail = "À définir : PORTAINER_URL et PORTAINER_API_TOKEN";
  } else if (portainerOverview?.available) {
    portainerDetail = `${plural(portainerOverview.images.length, "image")}, ${plural(portainerOverview.volumes.length, "volume")}`;
  }

  return (
    <Panel title="Connexions">
      <ul className="-my-2 divide-y divide-border">
        <ConnectionRow
          name="Docker"
          detail={
            containers
              ? `${containers.filter((c) => c.state === "running").length} en marche sur ${containers.length}`
              : dockerQuery.data
                ? "À définir : DOCKER_SOCKET_PATH"
                : undefined
          }
          end={
            containers ? (
              <Button
                variant="outline"
                className="h-11 rounded-xl px-4 md:h-9"
                render={<Link to="/services" />}
              >
                Services
              </Button>
            ) : (
              <ConnectorBadge
                query={{
                  isError: dockerQuery.isError,
                  data: dockerQuery.data ? { configured: false, online: false } : undefined,
                }}
              />
            )
          }
        />
        <ConnectionRow
          name="Tunnel Cloudflare"
          detail={cloudflareDetail}
          end={<ConnectorBadge query={cloudflareQuery} />}
        />
        <ConnectionRow
          name={nas?.deviceName ? `NAS ${nas.deviceName}` : "NAS"}
          detail={
            nas?.online
              ? describeNas(nas)
              : nas && !nas.configured
                ? "À définir : NAS_URL et NAS_API_TOKEN"
                : undefined
          }
          end={<ConnectorBadge query={nasQuery} />}
        />
        <ConnectionRow
          name="Portainer"
          detail={portainerDetail}
          end={<ConnectorBadge query={portainerQuery} />}
        />
      </ul>
    </Panel>
  );
}
