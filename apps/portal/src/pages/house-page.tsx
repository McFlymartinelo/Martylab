import { HomeLightsPanel } from "@/components/dashboard/home-lights-panel";
import { HomePanel } from "@/components/dashboard/home-panel";
import { PageHeader } from "@/components/cockpit/page-header";

export function HousePage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Maison" className="max-md:sr-only" />
      <HomeLightsPanel />
      <HomePanel />
    </div>
  );
}
