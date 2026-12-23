ALTER TABLE "push_notification_snapshots" ADD COLUMN "tracked_items" text DEFAULT '[]' NOT NULL;--> statement-breakpoint
ALTER TABLE "push_notification_snapshots" DROP COLUMN "fingerprint";
