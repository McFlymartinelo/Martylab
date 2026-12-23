import { PageHeader } from "@/components/cockpit/page-header";
import { PageTab, PageTabsList } from "@/components/cockpit/page-tabs";
import { CommandConsole } from "@/components/console/command-console";
import { ConsoleAuditTable } from "@/components/console/console-audit-table";
import { ContainerTerminal } from "@/components/console/container-terminal";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { useMfaStatusQuery } from "@/features/auth/use-mfa";
import { useConsoleCommandsQuery } from "@/features/console/use-console-query";

export function ConsolePage() {
  const terminalEnabled = useConsoleCommandsQuery().data?.terminalEnabled ?? false;
  const mfa = useMfaStatusQuery().data;

  let description = "Commandes autorisées et journalisées";
  if (mfa) {
    description = mfa.sessionVerified ? "Second facteur validé" : "Second facteur non validé";
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title={<span className="max-md:sr-only">Console</span>}
        description={description}
      />

      <Tabs defaultValue="commands" className="min-w-0 gap-3.5">
        <PageTabsList aria-label="Modes de la console">
          <PageTab value="commands">Commandes</PageTab>
          {terminalEnabled ? <PageTab value="terminal">Terminal</PageTab> : null}
          <PageTab value="audit">Audit</PageTab>
        </PageTabsList>

        {/* Gardés en place : changer d'onglet ne doit ni effacer les résultats
            ni couper une session de terminal ouverte. */}
        <TabsContent value="commands" keepMounted>
          <CommandConsole />
        </TabsContent>
        {terminalEnabled ? (
          <TabsContent value="terminal" keepMounted>
            <ContainerTerminal />
          </TabsContent>
        ) : null}
        <TabsContent value="audit">
          <ConsoleAuditTable />
        </TabsContent>
      </Tabs>
    </div>
  );
}
