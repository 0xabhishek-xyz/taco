CREATE TABLE `accounts` (
	`id` text PRIMARY KEY NOT NULL,
	`bank` text NOT NULL,
	`nickname` text NOT NULL,
	`last4` text,
	`default_bucket` text,
	`is_archived` integer DEFAULT 0 NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `budgets` (
	`id` text PRIMARY KEY NOT NULL,
	`scope_type` text NOT NULL,
	`scope_id` text NOT NULL,
	`monthly_limit` integer NOT NULL,
	`alert_at_80` integer DEFAULT 1 NOT NULL,
	`alert_at_100` integer DEFAULT 1 NOT NULL,
	`is_active` integer DEFAULT 1 NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `cash_pool_entries` (
	`id` text PRIMARY KEY NOT NULL,
	`account_id` text,
	`amount` integer NOT NULL,
	`balance_remaining` integer NOT NULL,
	`source` text DEFAULT 'atm' NOT NULL,
	`occurred_at` integer NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`account_id`) REFERENCES `accounts`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE TABLE `categories` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`icon` text NOT NULL,
	`color_token` text NOT NULL,
	`is_business_friendly` integer DEFAULT 1 NOT NULL,
	`is_starter` integer DEFAULT 0 NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `categories_name_unique` ON `categories` (`name`);--> statement-breakpoint
CREATE TABLE `merchant_patterns` (
	`id` text PRIMARY KEY NOT NULL,
	`merchant_id` text NOT NULL,
	`account_id` text,
	`category_id` text,
	`bucket` text,
	`amount_min` integer,
	`amount_max` integer,
	`time_of_day_band` text,
	`day_of_week_band` text,
	`trust_tier` text DEFAULT 'apprentice' NOT NULL,
	`consecutive_confirmations` integer DEFAULT 0 NOT NULL,
	`consecutive_overrides` integer DEFAULT 0 NOT NULL,
	`trusted_since_at` integer,
	`last_seen_at` integer,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`merchant_id`) REFERENCES `merchants`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`account_id`) REFERENCES `accounts`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE TABLE `merchants` (
	`id` text PRIMARY KEY NOT NULL,
	`canonical_name` text NOT NULL,
	`normalized_name` text NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `merchants_normalized_unique` ON `merchants` (`normalized_name`);--> statement-breakpoint
CREATE TABLE `refund_pairs` (
	`id` text PRIMARY KEY NOT NULL,
	`debit_txn_id` text NOT NULL,
	`credit_txn_id` text NOT NULL,
	`paired_at` integer NOT NULL,
	FOREIGN KEY (`debit_txn_id`) REFERENCES `transactions`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`credit_txn_id`) REFERENCES `transactions`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `transactions` (
	`id` text PRIMARY KEY NOT NULL,
	`account_id` text,
	`merchant_id` text,
	`pattern_id` text,
	`amount` integer NOT NULL,
	`direction` text NOT NULL,
	`category_id` text,
	`bucket` text,
	`code` text,
	`notes` text,
	`occurred_at` integer NOT NULL,
	`source` text DEFAULT 'manual' NOT NULL,
	`status` text DEFAULT 'confirmed' NOT NULL,
	`refund_pair_id` text,
	`possible_duplicate_of` text,
	`cash_pool_source_id` text,
	`calendar_evidence` text,
	`voice_captured` integer DEFAULT 0 NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`account_id`) REFERENCES `accounts`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`merchant_id`) REFERENCES `merchants`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`pattern_id`) REFERENCES `merchant_patterns`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`cash_pool_source_id`) REFERENCES `cash_pool_entries`(`id`) ON UPDATE no action ON DELETE set null
);
