CREATE TABLE `announcements` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`body` text NOT NULL,
	`category` text DEFAULT 'General' NOT NULL,
	`is_pinned` integer DEFAULT false NOT NULL,
	`created_by_user_id` text NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `challenges` (
	`id` text PRIMARY KEY NOT NULL,
	`code` text NOT NULL,
	`theme` text NOT NULL,
	`title` text NOT NULL,
	`summary` text NOT NULL,
	`problem_statement` text NOT NULL,
	`requirements_json` text NOT NULL,
	`deliverables_json` text NOT NULL,
	`evaluation_criteria_json` text NOT NULL,
	`difficulty` text DEFAULT 'Intermediate' NOT NULL,
	`is_sample` integer DEFAULT true NOT NULL,
	`is_active` integer DEFAULT true NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `challenges_code_unique` ON `challenges` (`code`);--> statement-breakpoint
CREATE TABLE `evaluations` (
	`id` text PRIMARY KEY NOT NULL,
	`submission_id` text NOT NULL,
	`judge_user_id` text NOT NULL,
	`rubric_scores_json` text NOT NULL,
	`total_score` integer NOT NULL,
	`feedback` text DEFAULT '' NOT NULL,
	`status` text DEFAULT 'draft' NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `evaluation_unique` ON `evaluations` (`submission_id`,`judge_user_id`);--> statement-breakpoint
CREATE TABLE `event_config` (
	`id` text PRIMARY KEY NOT NULL,
	`event_name` text NOT NULL,
	`edition_label` text NOT NULL,
	`tagline` text NOT NULL,
	`format_label` text NOT NULL,
	`dates_confirmed` integer DEFAULT false NOT NULL,
	`prizes_confirmed` integer DEFAULT false NOT NULL,
	`results_published` integer DEFAULT false NOT NULL,
	`show_demo_showcase` integer DEFAULT true NOT NULL,
	`registration_open_at` text DEFAULT '' NOT NULL,
	`registration_close_at` text DEFAULT '' NOT NULL,
	`submission_deadline_at` text DEFAULT '' NOT NULL,
	`finale_date_at` text DEFAULT '' NOT NULL,
	`venue_name` text NOT NULL,
	`venue_confirmed` integer DEFAULT false NOT NULL,
	`organizer_contact_email` text DEFAULT '' NOT NULL,
	`organizer_contact_phone` text DEFAULT '' NOT NULL,
	`organizer_contact_confirmed` integer DEFAULT false NOT NULL,
	`sponsors_json` text DEFAULT '[]' NOT NULL,
	`min_team_size` integer DEFAULT 2 NOT NULL,
	`max_team_size` integer DEFAULT 4 NOT NULL,
	`prizes_json` text NOT NULL,
	`timeline_json` text NOT NULL,
	`rubric_json` text NOT NULL,
	`rules_text` text NOT NULL,
	`code_of_conduct_text` text NOT NULL,
	`faqs_json` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `judge_assignments` (
	`id` text PRIMARY KEY NOT NULL,
	`judge_user_id` text NOT NULL,
	`submission_id` text NOT NULL,
	`assigned_by_user_id` text NOT NULL,
	`assigned_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `judge_submission_unique` ON `judge_assignments` (`judge_user_id`,`submission_id`);--> statement-breakpoint
CREATE TABLE `password_resets` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`token_hash` text NOT NULL,
	`expires_at` text NOT NULL,
	`used_at` text,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `password_resets_token_hash_unique` ON `password_resets` (`token_hash`);--> statement-breakpoint
CREATE TABLE `published_results` (
	`id` text PRIMARY KEY NOT NULL,
	`rank` integer NOT NULL,
	`award_title` text NOT NULL,
	`team_id` text,
	`submission_id` text,
	`team_name` text NOT NULL,
	`project_title` text NOT NULL,
	`challenge_title` text NOT NULL,
	`final_score` integer NOT NULL,
	`summary` text NOT NULL,
	`is_demo` integer DEFAULT true NOT NULL,
	`published_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `sessions` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`token_hash` text NOT NULL,
	`expires_at` text NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `sessions_token_hash_unique` ON `sessions` (`token_hash`);--> statement-breakpoint
CREATE TABLE `submissions` (
	`id` text PRIMARY KEY NOT NULL,
	`team_id` text NOT NULL,
	`challenge_id` text NOT NULL,
	`title` text NOT NULL,
	`description` text NOT NULL,
	`tech_stack_json` text DEFAULT '[]' NOT NULL,
	`repo_url` text DEFAULT '' NOT NULL,
	`demo_url` text DEFAULT '' NOT NULL,
	`presentation_file_id` text,
	`status` text DEFAULT 'draft' NOT NULL,
	`submitted_at` text,
	`updated_at` text NOT NULL,
	`is_demo` integer DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `submissions_team_unique` ON `submissions` (`team_id`);--> statement-breakpoint
CREATE TABLE `team_members` (
	`id` text PRIMARY KEY NOT NULL,
	`team_id` text NOT NULL,
	`user_id` text NOT NULL,
	`joined_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `team_members_user_unique` ON `team_members` (`user_id`);--> statement-breakpoint
CREATE TABLE `teams` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`invite_code` text NOT NULL,
	`leader_user_id` text NOT NULL,
	`challenge_id` text,
	`shortlist_status` text DEFAULT 'registered' NOT NULL,
	`is_demo` integer DEFAULT false NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `teams_invite_code_unique` ON `teams` (`invite_code`);--> statement-breakpoint
CREATE TABLE `uploaded_file_chunks` (
	`id` text PRIMARY KEY NOT NULL,
	`file_id` text NOT NULL,
	`chunk_index` integer NOT NULL,
	`data_base64` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `file_chunk_unique` ON `uploaded_file_chunks` (`file_id`,`chunk_index`);--> statement-breakpoint
CREATE TABLE `uploaded_files` (
	`id` text PRIMARY KEY NOT NULL,
	`team_id` text NOT NULL,
	`uploaded_by_user_id` text NOT NULL,
	`filename` text NOT NULL,
	`mime_type` text NOT NULL,
	`byte_size` integer NOT NULL,
	`chunk_count` integer NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` text PRIMARY KEY NOT NULL,
	`email` text NOT NULL,
	`password_hash` text NOT NULL,
	`password_salt` text NOT NULL,
	`role` text DEFAULT 'participant' NOT NULL,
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
CREATE UNIQUE INDEX `users_email_unique` ON `users` (`email`);--> statement-breakpoint
CREATE UNIQUE INDEX `users_registration_code_unique` ON `users` (`registration_code`);