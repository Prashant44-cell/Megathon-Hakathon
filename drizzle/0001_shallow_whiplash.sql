CREATE TABLE `applications` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`opportunity_id` text NOT NULL,
	`status` text DEFAULT 'Saved' NOT NULL,
	`verification_type` text DEFAULT 'self_reported' NOT NULL,
	`notes` text DEFAULT '' NOT NULL,
	`applied_at` text,
	`project_url` text DEFAULT '' NOT NULL,
	`outcome_summary` text DEFAULT '' NOT NULL,
	`certificate_file_id` text,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `application_user_opp_unique` ON `applications` (`user_id`,`opportunity_id`);--> statement-breakpoint
CREATE TABLE `audit_logs` (
	`id` text PRIMARY KEY NOT NULL,
	`actor_user_id` text NOT NULL,
	`action` text NOT NULL,
	`target_type` text NOT NULL,
	`target_id` text NOT NULL,
	`summary` text NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `dismissed_recommendations` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`opportunity_id` text NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `dismissed_rec_unique` ON `dismissed_recommendations` (`user_id`,`opportunity_id`);--> statement-breakpoint
CREATE TABLE `faculty_assignments` (
	`id` text PRIMARY KEY NOT NULL,
	`faculty_user_id` text NOT NULL,
	`department` text NOT NULL,
	`academic_year` text DEFAULT 'ALL' NOT NULL,
	`assigned_by_user_id` text NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `faculty_dept_unique` ON `faculty_assignments` (`faculty_user_id`,`department`,`academic_year`);--> statement-breakpoint
CREATE TABLE `faculty_recommendations` (
	`id` text PRIMARY KEY NOT NULL,
	`faculty_user_id` text NOT NULL,
	`opportunity_id` text NOT NULL,
	`target_type` text NOT NULL,
	`target_user_id` text,
	`target_department` text,
	`target_year` text,
	`note` text NOT NULL,
	`guidance` text DEFAULT '' NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `import_logs` (
	`id` text PRIMARY KEY NOT NULL,
	`source_id` text NOT NULL,
	`status` text NOT NULL,
	`fetched_count` integer DEFAULT 0 NOT NULL,
	`imported_count` integer DEFAULT 0 NOT NULL,
	`duplicate_count` integer DEFAULT 0 NOT NULL,
	`error_message` text DEFAULT '' NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `notification_preferences` (
	`user_id` text PRIMARY KEY NOT NULL,
	`email_enabled` integer DEFAULT false NOT NULL,
	`digest_frequency` text DEFAULT 'instant' NOT NULL,
	`notify_new_matches` integer DEFAULT true NOT NULL,
	`notify_deadlines` integer DEFAULT true NOT NULL,
	`notify_faculty_recs` integer DEFAULT true NOT NULL,
	`notify_saved_updates` integer DEFAULT true NOT NULL,
	`reminder_days_before` integer DEFAULT 3 NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `notifications` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`type` text NOT NULL,
	`opportunity_id` text,
	`title` text NOT NULL,
	`body` text NOT NULL,
	`action_url` text DEFAULT '/notifications' NOT NULL,
	`dedup_key` text NOT NULL,
	`is_read` integer DEFAULT false NOT NULL,
	`is_obsolete` integer DEFAULT false NOT NULL,
	`email_status` text DEFAULT 'not_configured' NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `notifications_dedup_unique` ON `notifications` (`dedup_key`);--> statement-breakpoint
CREATE TABLE `opportunities` (
	`id` text PRIMARY KEY NOT NULL,
	`slug` text NOT NULL,
	`title` text NOT NULL,
	`organizer` text NOT NULL,
	`source_id` text,
	`source_name` text NOT NULL,
	`source_url` text NOT NULL,
	`apply_url` text NOT NULL,
	`category` text NOT NULL,
	`domain` text NOT NULL,
	`description` text NOT NULL,
	`required_skills_json` text DEFAULT '[]' NOT NULL,
	`eligibility_summary` text NOT NULL,
	`eligibility_confirmed` integer DEFAULT false NOT NULL,
	`eligible_years_json` text DEFAULT '[]' NOT NULL,
	`eligible_departments_json` text DEFAULT '[]' NOT NULL,
	`experience_level` text DEFAULT 'All Levels' NOT NULL,
	`registration_deadline_at` text NOT NULL,
	`event_start_at` text DEFAULT '' NOT NULL,
	`event_end_at` text DEFAULT '' NOT NULL,
	`timezone` text DEFAULT 'Asia/Kolkata (IST)' NOT NULL,
	`mode` text DEFAULT 'Online' NOT NULL,
	`venue` text DEFAULT '' NOT NULL,
	`location` text DEFAULT 'Online' NOT NULL,
	`participation_format` text DEFAULT 'Individual' NOT NULL,
	`min_team_size` integer DEFAULT 1 NOT NULL,
	`max_team_size` integer DEFAULT 1 NOT NULL,
	`is_free` integer DEFAULT true NOT NULL,
	`fee_amount` text DEFAULT 'Free' NOT NULL,
	`reward_summary` text DEFAULT '' NOT NULL,
	`checklist_json` text DEFAULT '[]' NOT NULL,
	`required_docs_json` text DEFAULT '[]' NOT NULL,
	`contact_info` text DEFAULT '' NOT NULL,
	`verification_status` text DEFAULT 'verified' NOT NULL,
	`is_cit_hosted` integer DEFAULT false NOT NULL,
	`is_demo` integer DEFAULT true NOT NULL,
	`last_checked_at` text NOT NULL,
	`dedup_key` text NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `opportunities_slug_unique` ON `opportunities` (`slug`);--> statement-breakpoint
CREATE UNIQUE INDEX `opportunities_dedup_unique` ON `opportunities` (`dedup_key`);--> statement-breakpoint
CREATE TABLE `opportunity_reports` (
	`id` text PRIMARY KEY NOT NULL,
	`opportunity_id` text NOT NULL,
	`reported_by_user_id` text NOT NULL,
	`reason` text NOT NULL,
	`details` text DEFAULT '' NOT NULL,
	`status` text DEFAULT 'open' NOT NULL,
	`resolved_by_user_id` text,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `opportunity_sources` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`adapter_type` text NOT NULL,
	`feed_url` text DEFAULT '' NOT NULL,
	`is_enabled` integer DEFAULT true NOT NULL,
	`last_sync_at` text,
	`last_sync_status` text DEFAULT 'idle' NOT NULL,
	`last_sync_message` text DEFAULT '' NOT NULL,
	`items_imported` integer DEFAULT 0 NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `student_profiles` (
	`user_id` text PRIMARY KEY NOT NULL,
	`degree` text DEFAULT 'B.E. / B.Tech' NOT NULL,
	`graduation_year` integer DEFAULT 2028 NOT NULL,
	`skills_json` text DEFAULT '[]' NOT NULL,
	`interests_json` text DEFAULT '[]' NOT NULL,
	`preferred_domains_json` text DEFAULT '[]' NOT NULL,
	`experience_level` text DEFAULT 'Intermediate' NOT NULL,
	`preferred_types_json` text DEFAULT '[]' NOT NULL,
	`preferred_mode` text DEFAULT 'Any' NOT NULL,
	`preferred_location` text DEFAULT 'Chennai / Remote' NOT NULL,
	`portfolio_url` text DEFAULT '' NOT NULL,
	`github_url` text DEFAULT '' NOT NULL,
	`resume_file_id` text,
	`profile_completed` integer DEFAULT false NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_users` (
	`id` text PRIMARY KEY NOT NULL,
	`email` text NOT NULL,
	`password_hash` text NOT NULL,
	`password_salt` text NOT NULL,
	`role` text DEFAULT 'student' NOT NULL,
	`full_name` text NOT NULL,
	`college` text NOT NULL,
	`department` text NOT NULL,
	`year_of_study` text NOT NULL,
	`phone` text DEFAULT '' NOT NULL,
	`registration_code` text NOT NULL,
	`accepted_rules_at` text NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
INSERT INTO `__new_users`("id", "email", "password_hash", "password_salt", "role", "full_name", "college", "department", "year_of_study", "phone", "registration_code", "accepted_rules_at", "created_at") SELECT "id", "email", "password_hash", "password_salt", "role", "full_name", "college", "department", "year_of_study", "phone", "registration_code", "accepted_rules_at", "created_at" FROM `users`;--> statement-breakpoint
DROP TABLE `users`;--> statement-breakpoint
ALTER TABLE `__new_users` RENAME TO `users`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE UNIQUE INDEX `users_email_unique` ON `users` (`email`);--> statement-breakpoint
CREATE UNIQUE INDEX `users_registration_code_unique` ON `users` (`registration_code`);