import type { ConsoleAuditEntry, ConsoleAuditStatus } from "@martylab/shared";
import { Badge } from "@/components/ui/badge";
import { DataTable, type DataTableColumn } from "@/components/cockpit/data-table";
import { Panel } from "@/components/cockpit/panel";
import { useConsoleAuditQuery } from "@/features/console/use-console-query";
import { formatIsoDate } from "@/lib/format";

const statusLabel: Record<ConsoleAuditStatus, string> = {
  success: "Réussie",
  error: "Échouée",
  refused: "Refusée",
  pending_confirmation: "À confirmer",
};

const statusVariant: Record<
  ConsoleAuditStatus,
  "success" | "destructive" | "warn" | "outline"
> = {
  success: "success",
  error: "destructive",
  refused: "warn",
  pending_confirmation: "outline",
};

const riskLabel: Record<string, string> = {
  read: "Lecture",
  write: "Modification",
  destructive: "Sensible",
};

export function ConsoleAuditTable() {
  const auditQuery = useConsoleAuditQuery();
  const entries = auditQuery.data?.entries ?? [];

  const columns: DataTableColumn<ConsoleAuditEntry>[] = [
    {
      id: "createdAt",
      header: "Date",
      render: (entry) => formatIsoDate(entry.createdAt),
    },
    {
      id: "username",
      header: "Compte",
      render: (entry) => entry.username,
    },
    {
      id: "command",
      header: "Commande",
      mono: true,
      render: (entry) => (
        <span className="block max-w-80 truncate" title={entry.command}>
          {entry.command}
        </span>
      ),
    },
    {
      id: "status",
      header: "Statut",
      render: (entry) => (
        <Badge variant={statusVariant[entry.status]}>
          {statusLabel[entry.status] ?? entry.status}
        </Badge>
      ),
    },
    {
      id: "risk",
      header: "Risque",
      hideOnMobile: true,
      render: (entry) => (
        <span className="text-muted-foreground">{riskLabel[entry.risk] ?? "Inconnu"}</span>
      ),
    },
    {
      id: "output",
      header: "Aperçu",
      hideOnMobile: true,
      render: (entry) => (
        <span className="block max-w-72 truncate text-muted-foreground">
          {entry.outputPreview ?? "—"}
        </span>
      ),
    },
  ];

  return (
    <Panel title="Dernières actions">
      {auditQuery.isError && entries.length === 0 ? (
        <p className="text-sm text-destructive" role="alert">
          Le journal d&apos;audit est indisponible.
        </p>
      ) : auditQuery.isLoading ? (
        <p className="text-sm text-muted-foreground">Chargement du journal…</p>
      ) : (
        <DataTable
          columns={columns}
          rows={entries}
          rowKey={(entry) => entry.id}
          caption="Journal d'audit de la console"
          emptyMessage="Aucune commande exécutée pour le moment."
        />
      )}
    </Panel>
  );
}
