import { useState } from "react";
import { Container, Search } from "lucide-react";
import type { DockerContainerAction, DockerContainerSummary } from "@martylab/shared";
import { useAuthQuery } from "@/features/auth/use-auth-query";
import { useDockerContainerActionMutation } from "@/features/docker/use-docker-actions";
import { useDockerContainersQuery } from "@/features/docker/use-docker-query";
import { InlineEmpty } from "@/components/cockpit/feedback";
import { PageHeader } from "@/components/cockpit/page-header";
import { Panel } from "@/components/cockpit/panel";
import { LogsDialog } from "@/components/services/logs-dialog";
import { ServiceRow } from "@/components/services/service-row";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { containerIssue, isPlatformContainer } from "@/lib/docker-state";
import { useToast } from "@/lib/use-toast";

const doneTitle: Record<DockerContainerAction, string> = {
  start: "Service démarré",
  restart: "Service redémarré",
  stop: "Service arrêté",
};

function summarize(containers: DockerContainerSummary[]): string {
  const running = containers.filter((container) => container.state === "running").length;
  const stopped = containers.filter((container) => container.state === "exited").length;
  const other = containers.length - running - stopped;
  return [
    `${running} en marche`,
    stopped > 0 ? `${stopped} arrêté${stopped > 1 ? "s" : ""}` : null,
    other > 0 ? `${other} dans un autre état` : null,
  ]
    .filter((part) => part !== null)
    .join(", ");
}

export function ServicesPage() {
  const canManage = useAuthQuery().data?.user?.role === "admin";
  const dockerQuery = useDockerContainersQuery();
  const actionMutation = useDockerContainerActionMutation();
  const toast = useToast();
  const [filter, setFilter] = useState("");
  const [logsContainer, setLogsContainer] = useState<DockerContainerSummary | null>(null);
  const [confirmation, setConfirmation] = useState<{
    id: string;
    action: DockerContainerAction;
  } | null>(null);

  const containers = dockerQuery.data?.available ? dockerQuery.data.containers : null;
  const query = filter.trim().toLowerCase();
  const visible = (containers ?? [])
    .filter((container) => container.name.toLowerCase().includes(query))
    .sort((a, b) => a.name.localeCompare(b.name, "fr"));

  const groups = [
    { title: "À traiter", items: visible.filter((c) => containerIssue(c) !== null) },
    {
      title: "Applications",
      items: visible.filter((c) => !containerIssue(c) && !isPlatformContainer(c.name)),
    },
    {
      title: "Plateforme",
      items: visible.filter((c) => !containerIssue(c) && isPlatformContainer(c.name)),
    },
  ].filter((group) => group.items.length > 0);

  const pending = actionMutation.isPending ? actionMutation.variables : null;
  const failedName = actionMutation.isError
    ? containers?.find((c) => c.id === actionMutation.variables.containerId)?.name
    : undefined;

  function run(container: DockerContainerSummary, action: DockerContainerAction) {
    setConfirmation(null);
    actionMutation.mutate(
      { containerId: container.id, action },
      {
        onSuccess: () =>
          toast.show({ title: doneTitle[action], description: container.name, type: "success" }),
      },
    );
  }

  function request(container: DockerContainerSummary, action: DockerContainerAction) {
    if (action === "start") {
      run(container, action);
    } else {
      setConfirmation({ id: container.id, action });
    }
  }

  return (
    <div className="space-y-4">
      <PageHeader
        className="flex-row items-center justify-between"
        title={<span className="max-md:sr-only">Services</span>}
        description={containers ? summarize(containers) : "Conteneurs du serveur"}
        actions={
          <>
            {!canManage ? <Badge variant="outline">Lecture seule</Badge> : null}
            {containers && containers.length > 0 ? (
              <div className="relative max-md:hidden">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  type="search"
                  value={filter}
                  onChange={(event) => setFilter(event.target.value)}
                  placeholder="Filtrer…"
                  aria-label="Filtrer les services"
                  className="h-10 w-56 rounded-xl pl-9"
                />
              </div>
            ) : null}
          </>
        }
      />

      {actionMutation.isError ? (
        <p className="rounded-2xl bg-destructive/10 px-4.5 py-3 text-destructive" role="alert">
          L&apos;action{failedName ? ` sur ${failedName}` : ""} n&apos;a pas été confirmée par le
          serveur. Vérifie l&apos;état du service avant de recommencer.
        </p>
      ) : null}

      {dockerQuery.isLoading ? (
        <div className="h-64 animate-pulse rounded-2xl bg-card" aria-hidden="true" />
      ) : dockerQuery.isError && !containers ? (
        <InlineEmpty
          icon={Container}
          title="Docker ne répond pas"
          description="Martylab n'arrive pas à lire l'état des services. Nouvel essai automatique."
        />
      ) : !containers ? (
        <InlineEmpty
          icon={Container}
          title="Docker n'est pas connecté"
          description="Sur le serveur, monte /var/run/docker.sock et définis DOCKER_SOCKET_PATH et DOCKER_GID."
        />
      ) : containers.length === 0 ? (
        <InlineEmpty icon={Container} title="Aucun service sur ce serveur" />
      ) : groups.length === 0 ? (
        <InlineEmpty icon={Search} title={`Aucun service ne correspond à « ${filter.trim()} »`} />
      ) : (
        <div className="grid items-start gap-3.5 lg:grid-cols-2">
          {dockerQuery.isError ? (
            <p className="text-sm text-muted-foreground lg:col-span-2" role="status">
              Docker ne répond plus. Voici le dernier état connu.
            </p>
          ) : null}
          {groups.map((group) => (
            <Panel
              key={group.title}
              title={group.title}
              className={group.title === "À traiter" ? "lg:col-span-2" : undefined}
            >
              <ul className="-my-2 divide-y divide-border">
                {group.items.map((container) => (
                  <ServiceRow
                    key={container.id}
                    container={container}
                    canManage={canManage}
                    busy={actionMutation.isPending}
                    pendingAction={
                      pending?.containerId === container.id ? pending.action : null
                    }
                    confirming={confirmation?.id === container.id ? confirmation.action : null}
                    onRequest={(action) => request(container, action)}
                    onConfirm={(action) => run(container, action)}
                    onCancel={() => setConfirmation(null)}
                    onShowLogs={() => setLogsContainer(container)}
                  />
                ))}
              </ul>
            </Panel>
          ))}
        </div>
      )}

      <LogsDialog container={logsContainer} onClose={() => setLogsContainer(null)} />
    </div>
  );
}
