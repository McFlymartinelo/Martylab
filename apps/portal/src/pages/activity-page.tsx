import { RecentActivityPanel } from "@/components/dashboard/recent-activity-panel";
import { PageHeader } from "@/components/cockpit/page-header";

export function ActivityPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Journal"
        description="Les actions lancées par l'assistant. Les commandes de la console ont leur propre journal, dans Console."
      />
      <RecentActivityPanel />
    </div>
  );
}
