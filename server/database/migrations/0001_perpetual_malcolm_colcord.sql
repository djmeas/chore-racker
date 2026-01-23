PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_activities` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` integer NOT NULL,
	`name` text NOT NULL,
	`description` text,
	`color` text DEFAULT '#6366f1',
	`unit_type` text DEFAULT 'times',
	`reward_points_per_minute` integer,
	`reward_points_per_hour` integer,
	`reward_points_per_times` integer,
	`created_at` text DEFAULT '2026-01-23T04:24:49.824Z' NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
INSERT INTO `__new_activities`("id", "user_id", "name", "description", "color", "unit_type", "reward_points_per_minute", "reward_points_per_hour", "reward_points_per_times", "created_at") SELECT "id", "user_id", "name", "description", "color", "unit_type", NULL, NULL, NULL, "created_at" FROM `activities`;--> statement-breakpoint
DROP TABLE `activities`;--> statement-breakpoint
ALTER TABLE `__new_activities` RENAME TO `activities`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE TABLE `__new_activity_entries` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` integer NOT NULL,
	`activity_id` integer NOT NULL,
	`completed_date` text NOT NULL,
	`value` integer DEFAULT 1,
	`reward_points_earned` integer DEFAULT 0,
	`created_at` text DEFAULT '2026-01-23T04:24:49.824Z' NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`activity_id`) REFERENCES `activities`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
INSERT INTO `__new_activity_entries`("id", "user_id", "activity_id", "completed_date", "value", "reward_points_earned", "created_at") SELECT "id", "user_id", "activity_id", "completed_date", "value", 0, "created_at" FROM `activity_entries`;--> statement-breakpoint
DROP TABLE `activity_entries`;--> statement-breakpoint
ALTER TABLE `__new_activity_entries` RENAME TO `activity_entries`;--> statement-breakpoint
CREATE TABLE `__new_users` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`username` text NOT NULL,
	`password_hash` text NOT NULL,
	`created_at` text DEFAULT '2026-01-23T04:24:49.823Z' NOT NULL
);
--> statement-breakpoint
INSERT INTO `__new_users`("id", "username", "password_hash", "created_at") SELECT "id", "username", "password_hash", "created_at" FROM `users`;--> statement-breakpoint
DROP TABLE `users`;--> statement-breakpoint
ALTER TABLE `__new_users` RENAME TO `users`;--> statement-breakpoint
CREATE UNIQUE INDEX `users_username_unique` ON `users` (`username`);