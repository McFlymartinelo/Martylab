import { useDockerContainersQuery } from "@/features/docker/use-docker-query";
import { useNotifications } from "@/features/notifications/notifications-context";
import {
  useSystemLiveQuery,
  useSystemOverviewQuery,
} from "@/features/system/use-system-metrics-query";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { PageHeader } from "@/components/cockpit/page-header";
import { PageTab, PageTabsList } from "@/components/cockpit/page-tabs";
import { SystemHardwareTab } from "@/components/system/tabs/system-hardware-tab";
import { SystemJournalTab } from "@/components/system/tabs/system-journal-tab";
import { SystemNetworkTab } from "@/components/system/tabs/system-network-tab";
import { SystemOverviewTab } from "@/components/system/tabs/system-overview-tab";
import { SystemProcessesTab } from "@/components/system/tabs/system-processes-tab";
import { SystemStorageTab } from "@/components/system/tabs/system-storage-tab";
import { formatUptime } from "@/lib/format";

const tabs = [
  { id: "overview", label: "Vue d'ensemble", Content: SystemOverviewTab },
  { id: "network", label: "Réseau", Content: SystemNetworkTab },
  { id: "storage", label: "Stockage", Content: SystemStorageTab },
  { id: "processes", label: "Processus", Content: SystemProcessesTab },
  { id: "hardware", label: "Matériel", Content: SystemHardwareTab },
  { id: "journal", label: "Journal", Content: SystemJournalTab },
] as const;

/** L'état en un mot, tiré des mêmes alertes que l'accueil et la cloche. */
function ServerStatus() {
  const { items, isLoading } = useNotifications();
  const metricsQuery = useSystemLiveQuery(1_000);
  const dockerQuery = useDockerContainersQuery();

  const issues = items.filter((item) =>
    ["platform", "system", "service"].includes(item.source),
  );
  const className = "h-7 px-3 text-sm";

  if (issues.some((item) => item.severity === "critical")) {
    return <Badge variant="destructive" className={className}>Problème en cours</Badge>;
  }
  if (issues.length > 0) {
    return <Badge variant="warn" className={className}>À surveiller</Badge>;
  }
  if (metricsQuery.isError) {
    return <Badge variant="outline" className={className}>Mesures indisponibles</Badge>;
  }
  if (isLoading || dockerQuery.isLoading) {
    return null;
  }
  // Sans Docker, on ne sait pas si les services tournent : pas de « tout va bien ».
  if (dockerQuery.isError || !dockerQuery.data?.available) {
    return <Badge variant="outline" className={className}>État partiel</Badge>;
  }
  return <Badge variant="success" className={className}>Tout va bien</Badge>;
}

export function SystemPage() {
  const metrics = useSystemLiveQuery(1_000).data;
  const os = useSystemOverviewQuery().data?.facts.os;

  let description = "État du serveur";
  if (metrics?.source === "container") {
    description = "Mesures du conteneur Martylab, pas du serveur";
  } else if (metrics) {
    description = `${os ? `${os}, en` : "En"} marche depuis ${formatUptime(metrics.uptimeSeconds).replaceAll(" ", "\u00a0")}`;
  }

  return (
    <div className="space-y-4">
      <PageHeader
        className="flex-row items-center justify-between"
        title={<span className="max-md:sr-only">Système</span>}
        description={description}
        actions={<ServerStatus />}
      />

      <Tabs defaultValue="overview" className="min-w-0 gap-3.5">
        <PageTabsList aria-label="Sections du système">
          {tabs.map(({ id, label }) => (
            <PageTab key={id} value={id}>
              {label}
            </PageTab>
          ))}
        </PageTabsList>

        {tabs.map(({ id, Content }) => (
          <TabsContent key={id} value={id}>
            <Content />
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
