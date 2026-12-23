import { HomeAlerts } from "@/components/home/home-alerts";
import { HouseTile } from "@/components/home/house-tile";
import { JellyfinTile } from "@/components/home/jellyfin-tile";
import { MatchdayTile } from "@/components/home/matchday-tile";
import { PhotosTile } from "@/components/home/photos-tile";
import { ServerTile } from "@/components/home/server-tile";

/** Le titre de l'accueil (salutation et date) est porté par la barre du haut. */
export function DashboardPage() {
  return (
    <div className="space-y-3 md:space-y-3.5">
      <HomeAlerts />
      <div className="grid gap-3 md:gap-3.5 lg:grid-cols-[1.7fr_1fr]">
        <JellyfinTile />
        <HouseTile />
      </div>
      <div className="grid gap-3 sm:grid-cols-2 md:gap-3.5 lg:grid-cols-3 sm:max-lg:*:last:col-span-2">
        <MatchdayTile />
        <ServerTile />
        <PhotosTile />
      </div>
    </div>
  );
}
