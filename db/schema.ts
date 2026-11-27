import {
  sqliteTable,
  text,
  integer,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";

export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  passwordSalt: text("password_salt").notNull(),
  role: text("role").notNull().default("student"), // 'student' | 'faculty' | 'judge' | 'admin'
  fullName: text("full_name").notNull(),
  college: text("college").notNull(),
  department: text("department").notNull(),
  yearOfStudy: text("year_of_study").notNull(),
  phone: text("phone").notNull().default(""),
  registrationCode: text("registration_code").notNull().unique(),
  acceptedRulesAt: text("accepted_rules_at").notNull(),
  createdAt: text("created_at").notNull(),
});

export const studentProfiles = sqliteTable("student_profiles", {
  userId: text("user_id").primaryKey(),
  degree: text("degree").notNull().default("B.E. / B.Tech"),
  graduationYear: integer("graduation_year").notNull().default(2028),
  skillsJson: text("skills_json").notNull().default("[]"),
  interestsJson: text("interests_json").notNull().default("[]"),
  preferredDomainsJson: text("preferred_domains_json").notNull().default("[]"),
  experienceLevel: text("experience_level").notNull().default("Intermediate"), // 'Beginner' | 'Intermediate' | 'Advanced'
  preferredTypesJson: text("preferred_types_json").notNull().default("[]"),
  preferredMode: text("preferred_mode").notNull().default("Any"), // 'Any' | 'Online' | 'Offline' | 'Hybrid'
  preferredLocation: text("preferred_location").notNull().default("Chennai / Remote"),
  portfolioUrl: text("portfolio_url").notNull().default(""),
  githubUrl: text("github_url").notNull().default(""),
  resumeFileId: text("resume_file_id"),
  profileCompleted: integer("profile_completed", { mode: "boolean" })
    .notNull()
    .default(false),
  updatedAt: text("updated_at").notNull(),
});

export const facultyAssignments = sqliteTable(
  "faculty_assignments",
  {
    id: text("id").primaryKey(),
    facultyUserId: text("faculty_user_id").notNull(),
    department: text("department").notNull(),
    academicYear: text("academic_year").notNull().default("ALL"),
    assignedByUserId: text("assigned_by_user_id").notNull(),
    createdAt: text("created_at").notNull(),
  },
  (t) => [
    uniqueIndex("faculty_dept_unique").on(
      t.facultyUserId,
      t.department,
      t.academicYear
    ),
  ]
);

export const opportunitySources = sqliteTable("opportunity_sources", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  adapterType: text("adapter_type").notNull(), // 'manual' | 'csv' | 'json_feed' | 'rss_feed'
  feedUrl: text("feed_url").notNull().default(""),
  isEnabled: integer("is_enabled", { mode: "boolean" }).notNull().default(true),
  lastSyncAt: text("last_sync_at"),
  lastSyncStatus: text("last_sync_status").notNull().default("idle"), // 'idle' | 'success' | 'error'
  lastSyncMessage: text("last_sync_message").notNull().default(""),
  itemsImported: integer("items_imported").notNull().default(0),
  createdAt: text("created_at").notNull(),
});

export const importLogs = sqliteTable("import_logs", {
  id: text("id").primaryKey(),
  sourceId: text("source_id").notNull(),
  status: text("status").notNull(), // 'success' | 'partial' | 'error'
  fetchedCount: integer("fetched_count").notNull().default(0),
  importedCount: integer("imported_count").notNull().default(0),
  duplicateCount: integer("duplicate_count").notNull().default(0),
  errorMessage: text("error_message").notNull().default(""),
  createdAt: text("created_at").notNull(),
});

export const opportunities = sqliteTable(
  "opportunities",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    organizer: text("organizer").notNull(),
    sourceId: text("source_id"),
    sourceName: text("source_name").notNull(),
    sourceUrl: text("source_url").notNull(),
    applyUrl: text("apply_url").notNull(),
    category: text("category").notNull(), // 'Coding Contest' | 'Hackathon' | 'Research Challenge' | 'Internship'
    domain: text("domain").notNull(),
    description: text("description").notNull(),
    requiredSkillsJson: text("required_skills_json").notNull().default("[]"),
    eligibilitySummary: text("eligibility_summary").notNull(),
    eligibilityConfirmed: integer("eligibility_confirmed", { mode: "boolean" })
      .notNull()
      .default(false),
    eligibleYearsJson: text("eligible_years_json").notNull().default("[]"),
    eligibleDepartmentsJson: text("eligible_departments_json")
      .notNull()
      .default("[]"),
    experienceLevel: text("experience_level").notNull().default("All Levels"),
    registrationDeadlineAt: text("registration_deadline_at").notNull(),
    eventStartAt: text("event_start_at").notNull().default(""),
    eventEndAt: text("event_end_at").notNull().default(""),
    timezone: text("timezone").notNull().default("Asia/Kolkata (IST)"),
    mode: text("mode").notNull().default("Online"), // 'Online' | 'Offline' | 'Hybrid'
    venue: text("venue").notNull().default(""),
    location: text("location").notNull().default("Online"),
    participationFormat: text("participation_format")
      .notNull()
      .default("Individual"), // 'Individual' | 'Team' | 'Both'
    minTeamSize: integer("min_team_size").notNull().default(1),
    maxTeamSize: integer("max_team_size").notNull().default(1),
    isFree: integer("is_free", { mode: "boolean" }).notNull().default(true),
    feeAmount: text("fee_amount").notNull().default("Free"),
    rewardSummary: text("reward_summary").notNull().default(""),
    checklistJson: text("checklist_json").notNull().default("[]"),
    requiredDocsJson: text("required_docs_json").notNull().default("[]"),
    contactInfo: text("contact_info").notNull().default(""),
    verificationStatus: text("verification_status")
      .notNull()
      .default("verified"), // 'verified' | 'pending' | 'stale' | 'archived'
    isCitHosted: integer("is_cit_hosted", { mode: "boolean" })
      .notNull()
      .default(false),
    isDemo: integer("is_demo", { mode: "boolean" }).notNull().default(true),
    lastCheckedAt: text("last_checked_at").notNull(),
    dedupKey: text("dedup_key").notNull(),
    createdAt: text("created_at").notNull(),
    updatedAt: text("updated_at").notNull(),
  },
  (t) => [uniqueIndex("opportunities_dedup_unique").on(t.dedupKey)]
);

export const opportunityReports = sqliteTable("opportunity_reports", {
  id: text("id").primaryKey(),
  opportunityId: text("opportunity_id").notNull(),
  reportedByUserId: text("reported_by_user_id").notNull(),
  reason: text("reason").notNull(),
  details: text("details").notNull().default(""),
  status: text("status").notNull().default("open"), // 'open' | 'resolved' | 'dismissed'
  resolvedByUserId: text("resolved_by_user_id"),
  createdAt: text("created_at").notNull(),
});

export const dismissedRecommendations = sqliteTable(
  "dismissed_recommendations",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull(),
    opportunityId: text("opportunity_id").notNull(),
    createdAt: text("created_at").notNull(),
  },
  (t) => [uniqueIndex("dismissed_rec_unique").on(t.userId, t.opportunityId)]
);

export const applications = sqliteTable(
  "applications",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull(),
    opportunityId: text("opportunity_id").notNull(),
    status: text("status").notNull().default("Saved"), // 'Saved' | 'Preparing' | 'Applied' | 'Shortlisted' | 'Participating' | 'Completed' | 'Not Selected' | 'Withdrawn' | 'Closed'
    verificationType: text("verification_type")
      .notNull()
      .default("self_reported"), // 'self_reported' | 'cit_verified'
    notes: text("notes").notNull().default(""),
    appliedAt: text("applied_at"),
    projectUrl: text("project_url").notNull().default(""),
    outcomeSummary: text("outcome_summary").notNull().default(""),
    certificateFileId: text("certificate_file_id"),
    updatedAt: text("updated_at").notNull(),
  },
  (t) => [uniqueIndex("application_user_opp_unique").on(t.userId, t.opportunityId)]
);

export const facultyRecommendations = sqliteTable("faculty_recommendations", {
  id: text("id").primaryKey(),
  facultyUserId: text("faculty_user_id").notNull(),
  opportunityId: text("opportunity_id").notNull(),
  targetType: text("target_type").notNull(), // 'student' | 'department' | 'cohort'
  targetUserId: text("target_user_id"),
  targetDepartment: text("target_department"),
  targetYear: text("target_year"),
  note: text("note").notNull(),
  guidance: text("guidance").notNull().default(""),
  createdAt: text("created_at").notNull(),
});

export const notificationPreferences = sqliteTable("notification_preferences", {
  userId: text("user_id").primaryKey(),
  emailEnabled: integer("email_enabled", { mode: "boolean" })
    .notNull()
    .default(false),
  digestFrequency: text("digest_frequency").notNull().default("instant"), // 'instant' | 'daily' | 'weekly' | 'off'
  notifyNewMatches: integer("notify_new_matches", { mode: "boolean" })
    .notNull()
    .default(true),
  notifyDeadlines: integer("notify_deadlines", { mode: "boolean" })
    .notNull()
    .default(true),
  notifyFacultyRecs: integer("notify_faculty_recs", { mode: "boolean" })
    .notNull()
    .default(true),
  notifySavedUpdates: integer("notify_saved_updates", { mode: "boolean" })
    .notNull()
    .default(true),
  reminderDaysBefore: integer("reminder_days_before").notNull().default(3),
  updatedAt: text("updated_at").notNull(),
});

export const notifications = sqliteTable(
  "notifications",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull(),
    type: text("type").notNull(), // 'new_match' | 'deadline_reminder' | 'faculty_rec' | 'listing_update' | 'cit_event'
    opportunityId: text("opportunity_id"),
    title: text("title").notNull(),
    body: text("body").notNull(),
    actionUrl: text("action_url").notNull().default("/notifications"),
    dedupKey: text("dedup_key").notNull(),
    isRead: integer("is_read", { mode: "boolean" }).notNull().default(false),
    isObsolete: integer("is_obsolete", { mode: "boolean" })
      .notNull()
      .default(false),
    emailStatus: text("email_status").notNull().default("not_configured"), // 'not_configured' | 'sent' | 'skipped' | 'failed'
    createdAt: text("created_at").notNull(),
  },
  (t) => [uniqueIndex("notifications_dedup_unique").on(t.dedupKey)]
);

export const auditLogs = sqliteTable("audit_logs", {
  id: text("id").primaryKey(),
  actorUserId: text("actor_user_id").notNull(),
  action: text("action").notNull(),
  targetType: text("target_type").notNull(),
  targetId: text("target_id").notNull(),
  summary: text("summary").notNull(),
  createdAt: text("created_at").notNull(),
});

export const sessions = sqliteTable("sessions", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  tokenHash: text("token_hash").notNull().unique(),
  expiresAt: text("expires_at").notNull(),
  createdAt: text("created_at").notNull(),
});

export const passwordResets = sqliteTable("password_resets", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  tokenHash: text("token_hash").notNull().unique(),
  expiresAt: text("expires_at").notNull(),
  usedAt: text("used_at"),
  createdAt: text("created_at").notNull(),
});

export const eventConfig = sqliteTable("event_config", {
  id: text("id").primaryKey(),
  eventName: text("event_name").notNull(),
  editionLabel: text("edition_label").notNull(),
  tagline: text("tagline").notNull(),
  formatLabel: text("format_label").notNull(),
  datesConfirmed: integer("dates_confirmed", { mode: "boolean" })
    .notNull()
    .default(false),
  prizesConfirmed: integer("prizes_confirmed", { mode: "boolean" })
    .notNull()
    .default(false),
  resultsPublished: integer("results_published", { mode: "boolean" })
    .notNull()
    .default(false),
  showDemoShowcase: integer("show_demo_showcase", { mode: "boolean" })
    .notNull()
    .default(true),
  registrationOpenAt: text("registration_open_at").notNull().default(""),
  registrationCloseAt: text("registration_close_at").notNull().default(""),
  submissionDeadlineAt: text("submission_deadline_at").notNull().default(""),
  finaleDateAt: text("finale_date_at").notNull().default(""),
  venueName: text("venue_name").notNull(),
  venueConfirmed: integer("venue_confirmed", { mode: "boolean" })
    .notNull()
    .default(false),
  organizerContactEmail: text("organizer_contact_email").notNull().default(""),
  organizerContactPhone: text("organizer_contact_phone").notNull().default(""),
  organizerContactConfirmed: integer("organizer_contact_confirmed", {
    mode: "boolean",
  })
    .notNull()
    .default(false),
  sponsorsJson: text("sponsors_json").notNull().default("[]"),
  minTeamSize: integer("min_team_size").notNull().default(2),
  maxTeamSize: integer("max_team_size").notNull().default(4),
  prizesJson: text("prizes_json").notNull(),
  timelineJson: text("timeline_json").notNull(),
  rubricJson: text("rubric_json").notNull(),
  rulesText: text("rules_text").notNull(),
  codeOfConductText: text("code_of_conduct_text").notNull(),
  faqsJson: text("faqs_json").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const challenges = sqliteTable("challenges", {
  id: text("id").primaryKey(),
  code: text("code").notNull().unique(),
  theme: text("theme").notNull(),
  title: text("title").notNull(),
  summary: text("summary").notNull(),
  problemStatement: text("problem_statement").notNull(),
  requirementsJson: text("requirements_json").notNull(),
  deliverablesJson: text("deliverables_json").notNull(),
  evaluationCriteriaJson: text("evaluation_criteria_json").notNull(),
  difficulty: text("difficulty").notNull().default("Intermediate"),
  isSample: integer("is_sample", { mode: "boolean" }).notNull().default(true),
  isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: text("created_at").notNull(),
});

export const teams = sqliteTable("teams", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  inviteCode: text("invite_code").notNull().unique(),
  leaderUserId: text("leader_user_id").notNull(),
  challengeId: text("challenge_id"),
  shortlistStatus: text("shortlist_status").notNull().default("registered"),
  isDemo: integer("is_demo", { mode: "boolean" }).notNull().default(false),
  createdAt: text("created_at").notNull(),
});

export const teamMembers = sqliteTable(
  "team_members",
  {
    id: text("id").primaryKey(),
    teamId: text("team_id").notNull(),
    userId: text("user_id").notNull(),
    joinedAt: text("joined_at").notNull(),
  },
  (t) => [uniqueIndex("team_members_user_unique").on(t.userId)]
);

export const submissions = sqliteTable(
  "submissions",
  {
    id: text("id").primaryKey(),
    teamId: text("team_id").notNull(),
    challengeId: text("challenge_id").notNull(),
    title: text("title").notNull(),
    description: text("description").notNull(),
    techStackJson: text("tech_stack_json").notNull().default("[]"),
    repoUrl: text("repo_url").notNull().default(""),
    demoUrl: text("demo_url").notNull().default(""),
    presentationFileId: text("presentation_file_id"),
    status: text("status").notNull().default("draft"),
    submittedAt: text("submitted_at"),
    updatedAt: text("updated_at").notNull(),
    isDemo: integer("is_demo", { mode: "boolean" }).notNull().default(false),
  },
  (t) => [uniqueIndex("submissions_team_unique").on(t.teamId)]
);

export const uploadedFiles = sqliteTable("uploaded_files", {
  id: text("id").primaryKey(),
  teamId: text("team_id").notNull(), // teamId or 'user:<userId>' for student resumes/certificates
  uploadedByUserId: text("uploaded_by_user_id").notNull(),
  filename: text("filename").notNull(),
  mimeType: text("mime_type").notNull(),
  byteSize: integer("byte_size").notNull(),
  chunkCount: integer("chunk_count").notNull(),
  createdAt: text("created_at").notNull(),
});

export const uploadedFileChunks = sqliteTable(
  "uploaded_file_chunks",
  {
    id: text("id").primaryKey(),
    fileId: text("file_id").notNull(),
    chunkIndex: integer("chunk_index").notNull(),
    dataBase64: text("data_base64").notNull(),
  },
  (t) => [uniqueIndex("file_chunk_unique").on(t.fileId, t.chunkIndex)]
);

export const judgeAssignments = sqliteTable(
  "judge_assignments",
  {
    id: text("id").primaryKey(),
    judgeUserId: text("judge_user_id").notNull(),
    submissionId: text("submission_id").notNull(),
    assignedByUserId: text("assigned_by_user_id").notNull(),
    assignedAt: text("assigned_at").notNull(),
  },
  (t) => [
    uniqueIndex("judge_submission_unique").on(t.judgeUserId, t.submissionId),
  ]
);

export const evaluations = sqliteTable(
  "evaluations",
  {
    id: text("id").primaryKey(),
    submissionId: text("submission_id").notNull(),
    judgeUserId: text("judge_user_id").notNull(),
    rubricScoresJson: text("rubric_scores_json").notNull(),
    totalScore: integer("total_score").notNull(),
    feedback: text("feedback").notNull().default(""),
    status: text("status").notNull().default("draft"),
    updatedAt: text("updated_at").notNull(),
  },
  (t) => [uniqueIndex("evaluation_unique").on(t.submissionId, t.judgeUserId)]
);

export const announcements = sqliteTable("announcements", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  body: text("body").notNull(),
  category: text("category").notNull().default("General"),
  isPinned: integer("is_pinned", { mode: "boolean" }).notNull().default(false),
  createdByUserId: text("created_by_user_id").notNull(),
  createdAt: text("created_at").notNull(),
});

export const publishedResults = sqliteTable("published_results", {
  id: text("id").primaryKey(),
  rank: integer("rank").notNull(),
  awardTitle: text("award_title").notNull(),
  teamId: text("team_id"),
  submissionId: text("submission_id"),
  teamName: text("team_name").notNull(),
  projectTitle: text("project_title").notNull(),
  challengeTitle: text("challenge_title").notNull(),
  finalScore: integer("final_score").notNull(),
  summary: text("summary").notNull(),
  isDemo: integer("is_demo", { mode: "boolean" }).notNull().default(true),
  publishedAt: text("published_at").notNull(),
});
