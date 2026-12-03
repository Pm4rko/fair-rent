PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_rent_contribution` (
	`id` integer PRIMARY KEY NOT NULL,
	`canton` text NOT NULL,
	`rooms` real NOT NULL,
	`net_rent` integer NOT NULL,
	`lease_start_year` integer NOT NULL,
	`created_month` text NOT NULL
);
--> statement-breakpoint
INSERT INTO `__new_rent_contribution`("id", "canton", "rooms", "net_rent", "lease_start_year", "created_month") SELECT abs(random() % 140737488355327) + 1, "canton", "rooms", "net_rent", "lease_start_year", "created_month" FROM `rent_contribution` ORDER BY random();--> statement-breakpoint
DROP TABLE `rent_contribution`;--> statement-breakpoint
ALTER TABLE `__new_rent_contribution` RENAME TO `rent_contribution`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE INDEX `contribution_group_idx` ON `rent_contribution` (`canton`,`rooms`);