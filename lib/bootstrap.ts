import { getDb, getLibsqlClient } from "@/db";
import {
  announcements,
  applications,
  challenges,
  evaluations,
  eventConfig,
  facultyAssignments,
  facultyRecommendations,
  judgeAssignments,
  notificationPreferences,
  notifications,
  opportunities,
  opportunitySources,
  publishedResults,
  studentProfiles,
  submissions,
  teamMembers,
  teams,
  users,
} from "@/db/schema";
import {
  DEFAULT_CODE_OF_CONDUCT_TEXT,
  DEFAULT_FAQS,
  DEFAULT_PRIZES,
  DEFAULT_RUBRIC,
  DEFAULT_RULES_TEXT,
  DEFAULT_TIMELINE,
  SAMPLE_CHALLENGES,
} from "./cit-data";
import { generateSaltHex, hashPassword } from "./auth";
import { eq } from "drizzle-orm";

const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    password_salt TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'student',
    full_name TEXT NOT NULL,
    college TEXT NOT NULL,
    department TEXT NOT NULL,
    year_of_study TEXT NOT NULL,
    phone TEXT NOT NULL DEFAULT '',
    registration_code TEXT NOT NULL UNIQUE,
    accepted_rules_at TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS student_profiles (
    user_id TEXT PRIMARY KEY,
    degree TEXT NOT NULL DEFAULT 'B.E. / B.Tech',
    graduation_year INTEGER NOT NULL DEFAULT 2028,
    skills_json TEXT NOT NULL DEFAULT '[]',
    interests_json TEXT NOT NULL DEFAULT '[]',
    preferred_domains_json TEXT NOT NULL DEFAULT '[]',
    experience_level TEXT NOT NULL DEFAULT 'Intermediate',
    preferred_types_json TEXT NOT NULL DEFAULT '[]',
    preferred_mode TEXT NOT NULL DEFAULT 'Any',
    preferred_location TEXT NOT NULL DEFAULT 'Chennai / Remote',
    portfolio_url TEXT NOT NULL DEFAULT '',
    github_url TEXT NOT NULL DEFAULT '',
    resume_file_id TEXT,
    profile_completed INTEGER NOT NULL DEFAULT 0,
    updated_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS faculty_assignments (
    id TEXT PRIMARY KEY,
    faculty_user_id TEXT NOT NULL,
    department TEXT NOT NULL,
    academic_year TEXT NOT NULL DEFAULT 'ALL',
    assigned_by_user_id TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS faculty_dept_unique ON faculty_assignments(faculty_user_id, department, academic_year)`,
  `CREATE TABLE IF NOT EXISTS opportunity_sources (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    adapter_type TEXT NOT NULL,
    feed_url TEXT NOT NULL DEFAULT '',
    is_enabled INTEGER NOT NULL DEFAULT 1,
    last_sync_at TEXT,
    last_sync_status TEXT NOT NULL DEFAULT 'idle',
    last_sync_message TEXT NOT NULL DEFAULT '',
    items_imported INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS import_logs (
    id TEXT PRIMARY KEY,
    source_id TEXT NOT NULL,
    status TEXT NOT NULL,
    fetched_count INTEGER NOT NULL DEFAULT 0,
    imported_count INTEGER NOT NULL DEFAULT 0,
    duplicate_count INTEGER NOT NULL DEFAULT 0,
    error_message TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS opportunities (
    id TEXT PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    organizer TEXT NOT NULL,
    source_id TEXT,
    source_name TEXT NOT NULL,
    source_url TEXT NOT NULL,
    apply_url TEXT NOT NULL,
    category TEXT NOT NULL,
    domain TEXT NOT NULL,
    description TEXT NOT NULL,
    required_skills_json TEXT NOT NULL DEFAULT '[]',
    eligibility_summary TEXT NOT NULL,
    eligibility_confirmed INTEGER NOT NULL DEFAULT 0,
    eligible_years_json TEXT NOT NULL DEFAULT '[]',
    eligible_departments_json TEXT NOT NULL DEFAULT '[]',
    experience_level TEXT NOT NULL DEFAULT 'All Levels',
    registration_deadline_at TEXT NOT NULL,
    event_start_at TEXT NOT NULL DEFAULT '',
    event_end_at TEXT NOT NULL DEFAULT '',
    timezone TEXT NOT NULL DEFAULT 'Asia/Kolkata (IST)',
    mode TEXT NOT NULL DEFAULT 'Online',
    venue TEXT NOT NULL DEFAULT '',
    location TEXT NOT NULL DEFAULT 'Online',
    participation_format TEXT NOT NULL DEFAULT 'Individual',
    min_team_size INTEGER NOT NULL DEFAULT 1,
    max_team_size INTEGER NOT NULL DEFAULT 1,
    is_free INTEGER NOT NULL DEFAULT 1,
    fee_amount TEXT NOT NULL DEFAULT 'Free',
    reward_summary TEXT NOT NULL DEFAULT '',
    checklist_json TEXT NOT NULL DEFAULT '[]',
    required_docs_json TEXT NOT NULL DEFAULT '[]',
    contact_info TEXT NOT NULL DEFAULT '',
    verification_status TEXT NOT NULL DEFAULT 'verified',
    is_cit_hosted INTEGER NOT NULL DEFAULT 0,
    is_demo INTEGER NOT NULL DEFAULT 1,
    last_checked_at TEXT NOT NULL,
    dedup_key TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS opportunities_dedup_unique ON opportunities(dedup_key)`,
  `CREATE TABLE IF NOT EXISTS opportunity_reports (
    id TEXT PRIMARY KEY,
    opportunity_id TEXT NOT NULL,
    reported_by_user_id TEXT NOT NULL,
    reason TEXT NOT NULL,
    details TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'open',
    resolved_by_user_id TEXT,
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS dismissed_recommendations (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    opportunity_id TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS dismissed_rec_unique ON dismissed_recommendations(user_id, opportunity_id)`,
  `CREATE TABLE IF NOT EXISTS applications (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    opportunity_id TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Saved',
    verification_type TEXT NOT NULL DEFAULT 'self_reported',
    notes TEXT NOT NULL DEFAULT '',
    applied_at TEXT,
    project_url TEXT NOT NULL DEFAULT '',
    outcome_summary TEXT NOT NULL DEFAULT '',
    certificate_file_id TEXT,
    updated_at TEXT NOT NULL
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS application_user_opp_unique ON applications(user_id, opportunity_id)`,
  `CREATE TABLE IF NOT EXISTS faculty_recommendations (
    id TEXT PRIMARY KEY,
    faculty_user_id TEXT NOT NULL,
    opportunity_id TEXT NOT NULL,
    target_type TEXT NOT NULL,
    target_user_id TEXT,
    target_department TEXT,
    target_year TEXT,
    note TEXT NOT NULL,
    guidance TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS notification_preferences (
    user_id TEXT PRIMARY KEY,
    email_enabled INTEGER NOT NULL DEFAULT 0,
    digest_frequency TEXT NOT NULL DEFAULT 'instant',
    notify_new_matches INTEGER NOT NULL DEFAULT 1,
    notify_deadlines INTEGER NOT NULL DEFAULT 1,
    notify_faculty_recs INTEGER NOT NULL DEFAULT 1,
    notify_saved_updates INTEGER NOT NULL DEFAULT 1,
    reminder_days_before INTEGER NOT NULL DEFAULT 3,
    updated_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS notifications (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    type TEXT NOT NULL,
    opportunity_id TEXT,
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    action_url TEXT NOT NULL DEFAULT '/notifications',
    dedup_key TEXT NOT NULL,
    is_read INTEGER NOT NULL DEFAULT 0,
    is_obsolete INTEGER NOT NULL DEFAULT 0,
    email_status TEXT NOT NULL DEFAULT 'not_configured',
    created_at TEXT NOT NULL
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS notifications_dedup_unique ON notifications(dedup_key)`,
  `CREATE TABLE IF NOT EXISTS audit_logs (
    id TEXT PRIMARY KEY,
    actor_user_id TEXT NOT NULL,
    action TEXT NOT NULL,
    target_type TEXT NOT NULL,
    target_id TEXT NOT NULL,
    summary TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS sessions (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    token_hash TEXT NOT NULL UNIQUE,
    expires_at TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS password_resets (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    token_hash TEXT NOT NULL UNIQUE,
    expires_at TEXT NOT NULL,
    used_at TEXT,
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS event_config (
    id TEXT PRIMARY KEY,
    event_name TEXT NOT NULL,
    edition_label TEXT NOT NULL,
    tagline TEXT NOT NULL,
    format_label TEXT NOT NULL,
    dates_confirmed INTEGER NOT NULL DEFAULT 0,
    prizes_confirmed INTEGER NOT NULL DEFAULT 0,
    results_published INTEGER NOT NULL DEFAULT 0,
    show_demo_showcase INTEGER NOT NULL DEFAULT 1,
    registration_open_at TEXT NOT NULL DEFAULT '',
    registration_close_at TEXT NOT NULL DEFAULT '',
    submission_deadline_at TEXT NOT NULL DEFAULT '',
    finale_date_at TEXT NOT NULL DEFAULT '',
    venue_name TEXT NOT NULL,
    venue_confirmed INTEGER NOT NULL DEFAULT 0,
    organizer_contact_email TEXT NOT NULL DEFAULT '',
    organizer_contact_phone TEXT NOT NULL DEFAULT '',
    organizer_contact_confirmed INTEGER NOT NULL DEFAULT 0,
    sponsors_json TEXT NOT NULL DEFAULT '[]',
    min_team_size INTEGER NOT NULL DEFAULT 2,
    max_team_size INTEGER NOT NULL DEFAULT 4,
    prizes_json TEXT NOT NULL,
    timeline_json TEXT NOT NULL,
    rubric_json TEXT NOT NULL,
    rules_text TEXT NOT NULL,
    code_of_conduct_text TEXT NOT NULL,
    faqs_json TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS challenges (
    id TEXT PRIMARY KEY,
    code TEXT NOT NULL UNIQUE,
    theme TEXT NOT NULL,
    title TEXT NOT NULL,
    summary TEXT NOT NULL,
    problem_statement TEXT NOT NULL,
    requirements_json TEXT NOT NULL,
    deliverables_json TEXT NOT NULL,
    evaluation_criteria_json TEXT NOT NULL,
    difficulty TEXT NOT NULL DEFAULT 'Intermediate',
    is_sample INTEGER NOT NULL DEFAULT 1,
    is_active INTEGER NOT NULL DEFAULT 1,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS teams (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    invite_code TEXT NOT NULL UNIQUE,
    leader_user_id TEXT NOT NULL,
    challenge_id TEXT,
    shortlist_status TEXT NOT NULL DEFAULT 'registered',
    is_demo INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS team_members (
    id TEXT PRIMARY KEY,
    team_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    joined_at TEXT NOT NULL
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS team_members_user_unique ON team_members(user_id)`,
  `CREATE TABLE IF NOT EXISTS submissions (
    id TEXT PRIMARY KEY,
    team_id TEXT NOT NULL,
    challenge_id TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    tech_stack_json TEXT NOT NULL DEFAULT '[]',
    repo_url TEXT NOT NULL DEFAULT '',
    demo_url TEXT NOT NULL DEFAULT '',
    presentation_file_id TEXT,
    status TEXT NOT NULL DEFAULT 'draft',
    submitted_at TEXT,
    updated_at TEXT NOT NULL,
    is_demo INTEGER NOT NULL DEFAULT 0
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS submissions_team_unique ON submissions(team_id)`,
  `CREATE TABLE IF NOT EXISTS uploaded_files (
    id TEXT PRIMARY KEY,
    team_id TEXT NOT NULL,
    uploaded_by_user_id TEXT NOT NULL,
    filename TEXT NOT NULL,
    mime_type TEXT NOT NULL,
    byte_size INTEGER NOT NULL,
    chunk_count INTEGER NOT NULL,
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS uploaded_file_chunks (
    id TEXT PRIMARY KEY,
    file_id TEXT NOT NULL,
    chunk_index INTEGER NOT NULL,
    data_base64 TEXT NOT NULL
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS file_chunk_unique ON uploaded_file_chunks(file_id, chunk_index)`,
  `CREATE TABLE IF NOT EXISTS judge_assignments (
    id TEXT PRIMARY KEY,
    judge_user_id TEXT NOT NULL,
    submission_id TEXT NOT NULL,
    assigned_by_user_id TEXT NOT NULL,
    assigned_at TEXT NOT NULL
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS judge_submission_unique ON judge_assignments(judge_user_id, submission_id)`,
  `CREATE TABLE IF NOT EXISTS evaluations (
    id TEXT PRIMARY KEY,
    submission_id TEXT NOT NULL,
    judge_user_id TEXT NOT NULL,
    rubric_scores_json TEXT NOT NULL,
    total_score INTEGER NOT NULL,
    feedback TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'draft',
    updated_at TEXT NOT NULL
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS evaluation_unique ON evaluations(submission_id, judge_user_id)`,
  `CREATE TABLE IF NOT EXISTS announcements (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'General',
    is_pinned INTEGER NOT NULL DEFAULT 0,
    created_by_user_id TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS published_results (
    id TEXT PRIMARY KEY,
    rank INTEGER NOT NULL,
    award_title TEXT NOT NULL,
    team_id TEXT,
    submission_id TEXT,
    team_name TEXT NOT NULL,
    project_title TEXT NOT NULL,
    challenge_title TEXT NOT NULL,
    final_score INTEGER NOT NULL,
    summary TEXT NOT NULL,
    is_demo INTEGER NOT NULL DEFAULT 1,
    published_at TEXT NOT NULL
  )`,
];

let initInFlight: Promise<void> | null = null;

export async function ensureDatabaseReady(): Promise<void> {
  if (!initInFlight) {
    initInFlight = runBootstrap().finally(() => {
      initInFlight = null;
    });
  }
  return initInFlight;
}

async function runBootstrap(): Promise<void> {
  const client = getLibsqlClient();
  await client.batch(SCHEMA_STATEMENTS, "write");

  const db = getDb();
  const existing = await db
    .select({ id: eventConfig.id })
    .from(eventConfig)
    .where(eq(eventConfig.id, "default"))
    .limit(1);

  const existingOpps = await db
    .select({ id: opportunities.id })
    .from(opportunities)
    .limit(1);

  const now = new Date().toISOString();

  if (existing.length === 0) {
    await db
      .insert(eventConfig)
      .values({
        id: "default",
        eventName: "Megathon @ CIT",
        editionLabel: "Chennai Institute of Technology · Kundrathur",
        tagline:
          "Discover verified coding contests, hackathons, research challenges, internships, and CIT-hosted events.",
        formatLabel: "On-Campus & Hybrid · Shri. Parthasarathy Auditorium, CIT",
        datesConfirmed: true,
        prizesConfirmed: false,
        resultsPublished: false,
        showDemoShowcase: true,
        registrationOpenAt: "2026-11-27T09:00:00+05:30",
        registrationCloseAt: "2026-12-12T23:59:00+05:30",
        submissionDeadlineAt: "2026-12-19T18:00:00+05:30",
        finaleDateAt: "2026-12-20T09:30:00+05:30",
        venueName:
          "Shri. Parthasarathy Auditorium, Chennai Institute of Technology, Sarathy Nagar, Kundrathur, Chennai - 600069",
        venueConfirmed: true,
        organizerContactEmail: "info@citchennai.net",
        organizerContactPhone: "+91-44-7111-9111",
        organizerContactConfirmed: true,
        sponsorsJson: JSON.stringify([]),
        minTeamSize: 2,
        maxTeamSize: 4,
        prizesJson: JSON.stringify(DEFAULT_PRIZES),
        timelineJson: JSON.stringify(DEFAULT_TIMELINE),
        rubricJson: JSON.stringify(DEFAULT_RUBRIC),
        rulesText: DEFAULT_RULES_TEXT,
        codeOfConductText: DEFAULT_CODE_OF_CONDUCT_TEXT,
        faqsJson: JSON.stringify(DEFAULT_FAQS),
        updatedAt: now,
      })
      .onConflictDoNothing();

    for (const ch of SAMPLE_CHALLENGES) {
      await db
        .insert(challenges)
        .values({
          id: ch.id,
          code: ch.code,
          theme: ch.theme,
          title: ch.title,
          summary: ch.summary,
          problemStatement: ch.problemStatement,
          requirementsJson: JSON.stringify(ch.requirements),
          deliverablesJson: JSON.stringify(ch.deliverables),
          evaluationCriteriaJson: JSON.stringify(ch.evaluationCriteria),
          difficulty: ch.difficulty,
          isSample: ch.isSample,
          isActive: true,
          sortOrder: ch.sortOrder,
          createdAt: now,
        })
        .onConflictDoNothing();
    }
  }

  // Seed unified platform users, profiles, sources, and clearly labeled demo opportunities
  if (existingOpps.length > 0) return;

  const adminId = "demo-admin-cit";
  const facultyId = "demo-faculty-cit";
  const judgeId = "demo-judge-cit";
  const leaderId = "demo-student-cit";
  const memberId = "demo-peer-cit";

  const seedUsers = [
    {
      id: adminId,
      email: "organizer@megathon-demo.local",
      pass: "MegathonAdmin!2026",
      role: "admin",
      fullName: "CIT Platform Administrator (Demo)",
      college: "Chennai Institute of Technology",
      department: "Innovation & Academic Cell",
      yearOfStudy: "Other",
      registrationCode: "CIT-MEG-ADM001",
    },
    {
      id: facultyId,
      email: "faculty@megathon-demo.local",
      pass: "MegathonFaculty!2026",
      role: "faculty",
      fullName: "Dr. Meenakshi Sundaram (Demo Faculty)",
      college: "Chennai Institute of Technology",
      department: "B.E. Computer Science & Engineering",
      yearOfStudy: "Other",
      registrationCode: "CIT-MEG-FAC001",
    },
    {
      id: judgeId,
      email: "judge@megathon-demo.local",
      pass: "MegathonJudge!2026",
      role: "judge",
      fullName: "Dr. Aravind Raman (Demo Judge)",
      college: "Chennai Institute of Technology",
      department: "Computer Science & Engineering",
      yearOfStudy: "Other",
      registrationCode: "CIT-MEG-JDG001",
    },
    {
      id: leaderId,
      email: "student@megathon-demo.local",
      pass: "MegathonUser!2026",
      role: "student",
      fullName: "Kavya Subramanian (Demo Student)",
      college: "Chennai Institute of Technology",
      department: "B.E. Computer Science & Engineering",
      yearOfStudy: "3rd Year",
      registrationCode: "CIT-MEG-STU101",
    },
    {
      id: memberId,
      email: "teammate@megathon-demo.local",
      pass: "MegathonPeer!2026",
      role: "student",
      fullName: "Rohan Venkatesh (Demo Student)",
      college: "Chennai Institute of Technology",
      department: "B.Tech Artificial Intelligence & Data Science",
      yearOfStudy: "3rd Year",
      registrationCode: "CIT-MEG-STU102",
    },
  ];

  for (const u of seedUsers) {
    const salt = generateSaltHex();
    const hash = await hashPassword(u.pass, salt);
    await db
      .insert(users)
      .values({
        id: u.id,
        email: u.email,
        passwordHash: hash,
        passwordSalt: salt,
        role: u.role,
        fullName: u.fullName,
        college: u.college,
        department: u.department,
        yearOfStudy: u.yearOfStudy,
        phone: "",
        registrationCode: u.registrationCode,
        acceptedRulesAt: now,
        createdAt: now,
      })
      .onConflictDoNothing();
  }

  await db
    .insert(studentProfiles)
    .values([
      {
        userId: leaderId,
        degree: "B.E.",
        graduationYear: 2028,
        skillsJson: JSON.stringify([
          "Python",
          "TypeScript",
          "React",
          "Machine Learning",
          "SQL",
        ]),
        interestsJson: JSON.stringify([
          "Artificial Intelligence",
          "Distributed Systems",
          "Campus Innovation",
        ]),
        preferredDomainsJson: JSON.stringify([
          "AI & Machine Learning",
          "Full-Stack Engineering",
          "Algorithms & Systems",
        ]),
        experienceLevel: "Intermediate",
        preferredTypesJson: JSON.stringify([
          "Hackathon",
          "Coding Contest",
          "Internship",
        ]),
        preferredMode: "Any",
        preferredLocation: "Chennai / Online",
        portfolioUrl: "",
        githubUrl: "https://github.com/example-student",
        resumeFileId: null,
        profileCompleted: true,
        updatedAt: now,
      },
      {
        userId: memberId,
        degree: "B.Tech",
        graduationYear: 2028,
        skillsJson: JSON.stringify(["Python", "PyTorch", "Data Science"]),
        interestsJson: JSON.stringify(["Computer Vision", "Edge AI"]),
        preferredDomainsJson: JSON.stringify([
          "AI & Machine Learning",
          "Research & TinyML",
        ]),
        experienceLevel: "Intermediate",
        preferredTypesJson: JSON.stringify(["Research Challenge", "Hackathon"]),
        preferredMode: "Hybrid",
        preferredLocation: "Chennai",
        portfolioUrl: "",
        githubUrl: "",
        resumeFileId: null,
        profileCompleted: true,
        updatedAt: now,
      },
    ])
    .onConflictDoNothing();

  await db
    .insert(notificationPreferences)
    .values([
      {
        userId: leaderId,
        emailEnabled: false,
        digestFrequency: "instant",
        notifyNewMatches: true,
        notifyDeadlines: true,
        notifyFacultyRecs: true,
        notifySavedUpdates: true,
        reminderDaysBefore: 5,
        updatedAt: now,
      },
      {
        userId: memberId,
        emailEnabled: false,
        digestFrequency: "daily",
        notifyNewMatches: true,
        notifyDeadlines: true,
        notifyFacultyRecs: true,
        notifySavedUpdates: true,
        reminderDaysBefore: 3,
        updatedAt: now,
      },
    ])
    .onConflictDoNothing();

  await db
    .insert(facultyAssignments)
    .values([
      {
        id: "fac-assign-cse",
        facultyUserId: facultyId,
        department: "B.E. Computer Science & Engineering",
        academicYear: "ALL",
        assignedByUserId: adminId,
        createdAt: now,
      },
      {
        id: "fac-assign-aids",
        facultyUserId: facultyId,
        department: "B.Tech Artificial Intelligence & Data Science",
        academicYear: "ALL",
        assignedByUserId: adminId,
        createdAt: now,
      },
    ])
    .onConflictDoNothing();

  // Seed opportunity sources
  await db
    .insert(opportunitySources)
    .values([
      {
        id: "src-cit-hosted",
        name: "CIT Institutional Events",
        adapterType: "manual",
        feedUrl: "https://www.citchennai.edu.in",
        isEnabled: true,
        lastSyncAt: now,
        lastSyncStatus: "success",
        lastSyncMessage: "CIT-hosted Megathon event synced.",
        itemsImported: 1,
        createdAt: now,
      },
      {
        id: "src-curated-demo",
        name: "Curated Partner & Demo Feed",
        adapterType: "json_feed",
        feedUrl: "",
        isEnabled: true,
        lastSyncAt: now,
        lastSyncStatus: "success",
        lastSyncMessage: "Loaded 5 clearly labeled sample/demo external opportunities.",
        itemsImported: 5,
        createdAt: now,
      },
      {
        id: "src-csv-import",
        name: "Organizer CSV / Manual Importer",
        adapterType: "csv",
        feedUrl: "",
        isEnabled: true,
        lastSyncAt: null,
        lastSyncStatus: "idle",
        lastSyncMessage: "Ready for admin CSV or JSON batch imports.",
        itemsImported: 0,
        createdAt: now,
      },
    ])
    .onConflictDoNothing();

  // Seed 6 unified opportunities (1 CIT-hosted + 5 clearly labeled demo external listings)
  const dayMs = 86400_000;
  const inDays = (d: number) => new Date(Date.now() + d * dayMs).toISOString();

  const seedOpportunities: (typeof opportunities.$inferInsert)[] = [
      {
        id: "opp-megathon-cit",
        slug: "megathon-cit-campus-innovation",
        title: "Megathon @ CIT — Campus Innovation Sprint",
        organizer: "Chennai Institute of Technology (CIT)",
        sourceId: "src-cit-hosted",
        sourceName: "CIT Institutional Events",
        sourceUrl: "https://www.citchennai.edu.in",
        applyUrl: "/hosted",
        category: "Hackathon",
        domain: "AI & Machine Learning",
        description:
          "Flagship CIT-hosted engineering hackathon hosted at Shri. Parthasarathy Auditorium. Form teams of 2–4 students, select a curated problem statement, and pitch working prototypes to faculty and industry reviewers.",
        requiredSkillsJson: JSON.stringify([
          "Python",
          "TypeScript",
          "React",
          "Machine Learning",
        ]),
        eligibilitySummary:
          "Open to 1st–4th Year and PG engineering students across CIT departments.",
        eligibilityConfirmed: true,
        eligibleYearsJson: JSON.stringify([
          "1st Year",
          "2nd Year",
          "3rd Year",
          "4th Year",
          "Postgraduate",
        ]),
        eligibleDepartmentsJson: JSON.stringify(["ALL"]),
        experienceLevel: "All Levels",
        registrationDeadlineAt: "2026-12-12T23:59:00+05:30",
        eventStartAt: "2026-12-17T09:00:00+05:30",
        eventEndAt: "2026-12-20T18:00:00+05:30",
        timezone: "Asia/Kolkata (IST)",
        mode: "Hybrid",
        venue:
          "Shri. Parthasarathy Auditorium, CIT Kundrathur Campus, Chennai - 600069",
        location: "Chennai",
        participationFormat: "Team",
        minTeamSize: 2,
        maxTeamSize: 4,
        isFree: true,
        feeAmount: "Free",
        rewardSummary: "Proposed pool up to ₹1,00,000 (1st Place) + CoE Mentorship",
        checklistJson: JSON.stringify([
          "Complete your student profile and confirm college details",
          "Create or join a 2–4 member team using an 8-char invite code",
          "Select one of the 5 problem statements",
          "Submit Git repo, live demo URL, and PDF/PPTX deck before cutoff",
        ]),
        requiredDocsJson: JSON.stringify([
          "CIT Student ID",
          "Project Repository URL",
          "Presentation Deck (.pdf / .pptx)",
        ]),
        contactInfo: "info@citchennai.net · +91-44-7111-9111",
        verificationStatus: "verified",
        isCitHosted: true,
        isDemo: false,
        lastCheckedAt: now,
        dedupKey: "cit-hosted:megathon-cit",
        createdAt: now,
        updatedAt: now,
      },
      {
        id: "opp-demo-codeforge",
        slug: "codeforge-collegiate-algorithmic-cup-demo",
        title: "CodeForge Collegiate Algorithmic Cup (Demo Listing)",
        organizer: "CodeForge Collegiate Network (Demo)",
        sourceId: "src-curated-demo",
        sourceName: "Curated Demo Feed",
        sourceUrl: "https://example.org/codeforge-cup",
        applyUrl: "https://example.org/codeforge-cup/apply",
        category: "Coding Contest",
        domain: "Algorithms & Systems",
        description:
          "Timed 3-hour competitive programming contest testing graph algorithms, dynamic programming, and greedy optimization. Sample demonstration record for discovery & deadline alerts.",
        requiredSkillsJson: JSON.stringify(["Python", "C++", "Algorithms"]),
        eligibilitySummary:
          "Confirmed open to 2nd Year and 3rd Year B.E./B.Tech students.",
        eligibilityConfirmed: true,
        eligibleYearsJson: JSON.stringify(["2nd Year", "3rd Year"]),
        eligibleDepartmentsJson: JSON.stringify(["ALL"]),
        experienceLevel: "Intermediate",
        registrationDeadlineAt: inDays(2),
        eventStartAt: inDays(4),
        eventEndAt: inDays(4),
        timezone: "Asia/Kolkata (IST)",
        mode: "Online",
        venue: "Online Judge Portal",
        location: "Online",
        participationFormat: "Individual",
        minTeamSize: 1,
        maxTeamSize: 1,
        isFree: true,
        feeAmount: "Free",
        rewardSummary: "Merit certificates & leaderboard badges (Demo)",
        checklistJson: JSON.stringify([
          "Verify your CodeForge handle on the official contest portal",
          "Review ICPC-style I/O constraints",
          "Test starter environment 30 minutes prior",
        ]),
        requiredDocsJson: JSON.stringify(["College Email Verification"]),
        contactInfo: "Listed on official external page",
        verificationStatus: "verified",
        isCitHosted: false,
        isDemo: true,
        lastCheckedAt: now,
        dedupKey: "url:https://example.org/codeforge-cup",
        createdAt: now,
        updatedAt: now,
      },
      {
        id: "opp-demo-tinyml",
        slug: "edge-ai-tinyml-research-symposium-demo",
        title: "Edge-AI & TinyML Student Research Challenge (Demo Listing)",
        organizer: "Embedded AI Consortium (Demo)",
        sourceId: "src-curated-demo",
        sourceName: "Curated Demo Feed",
        sourceUrl: "https://example.org/tinyml-research",
        applyUrl: "https://example.org/tinyml-research/submit",
        category: "Research Challenge",
        domain: "AI & Machine Learning",
        description:
          "Submit a 4-page technical paper and quantized microcontroller inference benchmark targeting low-power environmental sensing. Sample demonstration record.",
        requiredSkillsJson: JSON.stringify([
          "Python",
          "Machine Learning",
          "TensorFlow",
        ]),
        eligibilitySummary:
          "Open to 3rd Year, 4th Year, and Postgraduate researchers.",
        eligibilityConfirmed: true,
        eligibleYearsJson: JSON.stringify([
          "3rd Year",
          "4th Year",
          "Postgraduate",
        ]),
        eligibleDepartmentsJson: JSON.stringify(["ALL"]),
        experienceLevel: "Intermediate",
        registrationDeadlineAt: inDays(6),
        eventStartAt: inDays(12),
        eventEndAt: inDays(14),
        timezone: "Asia/Kolkata (IST)",
        mode: "Hybrid",
        venue: "Regional Research Track · Chennai",
        location: "Chennai",
        participationFormat: "Team",
        minTeamSize: 1,
        maxTeamSize: 3,
        isFree: true,
        feeAmount: "Free",
        rewardSummary: "Research mentorship & publication grant (Demo)",
        checklistJson: JSON.stringify([
          "Prepare 4-page IEEE-style technical abstract",
          "Benchmark model latency & SRAM footprint",
          "Obtain faculty endorsement if submitting lab hardware data",
        ]),
        requiredDocsJson: JSON.stringify([
          "Technical Abstract PDF",
          "Reproducible Benchmark Repo",
        ]),
        contactInfo: "research-desk@example.org",
        verificationStatus: "verified",
        isCitHosted: false,
        isDemo: true,
        lastCheckedAt: now,
        dedupKey: "url:https://example.org/tinyml-research",
        createdAt: now,
        updatedAt: now,
      },
      {
        id: "opp-demo-cloud-intern",
        slug: "applied-cloud-systems-internship-demo",
        title: "Applied Cloud & SQL Systems Summer Internship (Demo Listing)",
        organizer: "EdgeScale Labs (Demo)",
        sourceId: "src-curated-demo",
        sourceName: "Curated Demo Feed",
        sourceUrl: "https://example.org/edgescale-internship",
        applyUrl: "https://example.org/edgescale-internship/apply",
        category: "Internship",
        domain: "Full-Stack Engineering",
        description:
          "8-week summer engineering internship focused on TypeScript APIs, distributed SQLite/D1 caching, and observability dashboards. Sample demonstration listing.",
        requiredSkillsJson: JSON.stringify([
          "TypeScript",
          "React",
          "SQL",
          "Next.js",
        ]),
        eligibilitySummary:
          "Open to 3rd Year and 4th Year CSE, IT, and AI&DS students.",
        eligibilityConfirmed: true,
        eligibleYearsJson: JSON.stringify(["3rd Year", "4th Year"]),
        eligibleDepartmentsJson: JSON.stringify([
          "Computer Science",
          "Artificial Intelligence",
          "Information Technology",
        ]),
        experienceLevel: "Intermediate",
        registrationDeadlineAt: inDays(9),
        eventStartAt: inDays(45),
        eventEndAt: inDays(105),
        timezone: "Asia/Kolkata (IST)",
        mode: "Hybrid",
        venue: "Chennai Tech Corridor / Hybrid",
        location: "Chennai",
        participationFormat: "Individual",
        minTeamSize: 1,
        maxTeamSize: 1,
        isFree: true,
        feeAmount: "Free",
        rewardSummary: "Stipend: ₹25,000 / month (Demo figure)",
        checklistJson: JSON.stringify([
          "Update resume PDF in your student profile",
          "Ensure GitHub portfolio showcases 2+ full-stack projects",
          "Complete external application form before cutoff",
        ]),
        requiredDocsJson: JSON.stringify(["Resume PDF", "GitHub Profile"]),
        contactInfo: "careers@example.org",
        verificationStatus: "verified",
        isCitHosted: false,
        isDemo: true,
        lastCheckedAt: now,
        dedupKey: "url:https://example.org/edgescale-internship",
        createdAt: now,
        updatedAt: now,
      },
      {
        id: "opp-demo-robotics-fellowship",
        slug: "robotics-coe-fellowship-verify-demo",
        title: "Industrial Robotics & Automation Fellowship (Demo Listing)",
        organizer: "National Mechatronics Guild (Demo)",
        sourceId: "src-curated-demo",
        sourceName: "Curated Demo Feed",
        sourceUrl: "https://example.org/robotics-fellowship",
        applyUrl: "https://example.org/robotics-fellowship/apply",
        category: "Internship",
        domain: "Robotics & IoT",
        description:
          "Hands-on industrial manipulator programming and kinematics fellowship. Eligibility parameters are partially unspecified by the external organizer — verify before applying.",
        requiredSkillsJson: JSON.stringify(["Python", "ROS", "Embedded C"]),
        eligibilitySummary:
          "External organizer did not publish exact academic year cutoffs — verify on official portal.",
        eligibilityConfirmed: false,
        eligibleYearsJson: JSON.stringify([]),
        eligibleDepartmentsJson: JSON.stringify([]),
        experienceLevel: "Advanced",
        registrationDeadlineAt: inDays(15),
        eventStartAt: inDays(30),
        eventEndAt: inDays(90),
        timezone: "Asia/Kolkata (IST)",
        mode: "Offline",
        venue: "Chennai Industrial Training Center",
        location: "Chennai",
        participationFormat: "Individual",
        minTeamSize: 1,
        maxTeamSize: 1,
        isFree: true,
        feeAmount: "Free",
        rewardSummary: "Fellowship Stipend & Lab Access (Demo)",
        checklistJson: JSON.stringify([
          "Confirm year-of-study eligibility on external website",
          "Prepare robotics/CAD project portfolio",
        ]),
        requiredDocsJson: JSON.stringify(["Resume", "Statement of Purpose"]),
        contactInfo: "",
        verificationStatus: "pending",
        isCitHosted: false,
        isDemo: true,
        lastCheckedAt: now,
        dedupKey: "url:https://example.org/robotics-fellowship",
        createdAt: now,
        updatedAt: now,
      },
      {
        id: "opp-demo-fintech-ctf",
        slug: "fintech-security-ctf-open-demo",
        title: "FinTech AppSec & CTF Challenge (Demo Listing)",
        organizer: "Open Cyber Guild (Demo)",
        sourceId: "src-curated-demo",
        sourceName: "Curated Demo Feed",
        sourceUrl: "https://example.org/fintech-ctf",
        applyUrl: "https://example.org/fintech-ctf/register",
        category: "Coding Contest",
        domain: "Cybersecurity",
        description:
          "Jeopardy-style web security, API hardening, and cryptography capture-the-flag contest for college teams. Sample demonstration listing.",
        requiredSkillsJson: JSON.stringify([
          "Cybersecurity",
          "Python",
          "Networking",
        ]),
        eligibilitySummary: "Open to 1st–4th Year college students.",
        eligibilityConfirmed: true,
        eligibleYearsJson: JSON.stringify([
          "1st Year",
          "2nd Year",
          "3rd Year",
          "4th Year",
        ]),
        eligibleDepartmentsJson: JSON.stringify(["ALL"]),
        experienceLevel: "Beginner",
        registrationDeadlineAt: inDays(18),
        eventStartAt: inDays(21),
        eventEndAt: inDays(22),
        timezone: "Asia/Kolkata (IST)",
        mode: "Online",
        venue: "Online CTF Arena",
        location: "Online",
        participationFormat: "Team",
        minTeamSize: 1,
        maxTeamSize: 3,
        isFree: true,
        feeAmount: "Free",
        rewardSummary: "Digital badges & security lab vouchers (Demo)",
        checklistJson: JSON.stringify([
          "Form a 1–3 member team on the external CTF portal",
          "Review competition rules & scope boundaries",
        ]),
        requiredDocsJson: JSON.stringify(["Team Roster"]),
        contactInfo: "ctf@example.org",
        verificationStatus: "verified",
        isCitHosted: false,
        isDemo: true,
        lastCheckedAt: now,
        dedupKey: "url:https://example.org/fintech-ctf",
        createdAt: now,
        updatedAt: now,
      },
    ];

  for (const opp of seedOpportunities) {
    await db.insert(opportunities).values(opp).onConflictDoNothing();
  }

  // Seed sample tracked applications, faculty recommendation, and notifications
  await db
    .insert(applications)
    .values([
      {
        id: "demo-app-1",
        userId: leaderId,
        opportunityId: "opp-demo-codeforge",
        status: "Saved",
        verificationType: "self_reported",
        notes: "Practicing dynamic programming problems this week.",
        appliedAt: null,
        projectUrl: "",
        outcomeSummary: "",
        certificateFileId: null,
        updatedAt: now,
      },
      {
        id: "demo-app-2",
        userId: leaderId,
        opportunityId: "opp-megathon-cit",
        status: "Participating",
        verificationType: "cit_verified",
        notes: "Registered with Team GridPulse for Smart Campus track.",
        appliedAt: now,
        projectUrl: "https://github.com/example/cit-gridpulse-demo",
        outcomeSummary: "Shortlisted for Shri. Parthasarathy Auditorium showcase",
        certificateFileId: null,
        updatedAt: now,
      },
    ])
    .onConflictDoNothing();

  await db
    .insert(facultyRecommendations)
    .values({
      id: "demo-frec-1",
      facultyUserId: facultyId,
      opportunityId: "opp-demo-tinyml",
      targetType: "department",
      targetUserId: null,
      targetDepartment: "B.E. Computer Science & Engineering",
      targetYear: "3rd Year",
      note: "Recommended for 3rd-year CSE students interested in Edge AI and embedded ML benchmarks.",
      guidance:
        "Focus your 4-page abstract on latency-accuracy tradeoffs; reach out during CSE lab hours for dataset review.",
      createdAt: now,
    })
    .onConflictDoNothing();

  await db
    .insert(notifications)
    .values([
      {
        id: "demo-notif-1",
        userId: leaderId,
        type: "faculty_rec",
        opportunityId: "opp-demo-tinyml",
        title: "Faculty Recommendation: Edge-AI & TinyML Research Challenge",
        body: "Dr. Meenakshi Sundaram recommended this opportunity for B.E. CSE (3rd Year): Focus your 4-page abstract on latency-accuracy tradeoffs.",
        actionUrl: "/opportunities/opp-demo-tinyml",
        dedupKey: `faculty_rec:${leaderId}:demo-frec-1`,
        isRead: false,
        isObsolete: false,
        emailStatus: "not_configured",
        createdAt: now,
      },
      {
        id: "demo-notif-2",
        userId: leaderId,
        type: "deadline_reminder",
        opportunityId: "opp-demo-codeforge",
        title: "Deadline approaching: CodeForge Collegiate Algorithmic Cup",
        body: "Saved opportunity closes in 2 day(s). Complete your registration on the official portal.",
        actionUrl: "/opportunities/opp-demo-codeforge",
        dedupKey: `deadline:${leaderId}:opp-demo-codeforge:seed`,
        isRead: false,
        isObsolete: false,
        emailStatus: "not_configured",
        createdAt: now,
      },
    ])
    .onConflictDoNothing();

  // Seed CIT-hosted demo team + submission + judge assignment
  const demoTeamId = "demo-team-zenith";
  const demoSubId = "demo-sub-gridpulse";

  await db
    .insert(teams)
    .values({
      id: demoTeamId,
      name: "Team GridPulse (Demo Team)",
      inviteCode: "CITDEMO8",
      leaderUserId: leaderId,
      challengeId: "ch-smart-campus",
      shortlistStatus: "shortlisted",
      isDemo: true,
      createdAt: now,
    })
    .onConflictDoNothing();

  await db
    .insert(teamMembers)
    .values([
      {
        id: "demo-tm-1",
        teamId: demoTeamId,
        userId: leaderId,
        joinedAt: now,
      },
      {
        id: "demo-tm-2",
        teamId: demoTeamId,
        userId: memberId,
        joinedAt: now,
      },
    ])
    .onConflictDoNothing();

  await db
    .insert(submissions)
    .values({
      id: demoSubId,
      teamId: demoTeamId,
      challengeId: "ch-smart-campus",
      title: "GridPulse — Campus Lab Load Balancer (Demo Submission)",
      description:
        "Illustrative sample submission demonstrating a campus lab power telemetry monitor and automated idle workstation scheduler.",
      techStackJson: JSON.stringify([
        "Next.js",
        "TypeScript",
        "Cloudflare D1",
        "Python Telemetry",
      ]),
      repoUrl: "https://github.com/example/cit-gridpulse-demo",
      demoUrl: "https://gridpulse-demo.example.org",
      presentationFileId: null,
      status: "submitted",
      submittedAt: now,
      updatedAt: now,
      isDemo: true,
    })
    .onConflictDoNothing();

  await db
    .insert(judgeAssignments)
    .values({
      id: "demo-assign-1",
      judgeUserId: judgeId,
      submissionId: demoSubId,
      assignedByUserId: adminId,
      assignedAt: now,
    })
    .onConflictDoNothing();

  await db
    .insert(evaluations)
    .values({
      id: "demo-eval-1",
      submissionId: demoSubId,
      judgeUserId: judgeId,
      rubricScoresJson: JSON.stringify({
        innovation: 21,
        execution: 25,
        impact: 22,
        presentation: 17,
      }),
      totalScore: 85,
      feedback:
        "Illustrative demo evaluation: strong telemetry modeling; clarify edge sensor fallback handling.",
      status: "draft",
      updatedAt: now,
    })
    .onConflictDoNothing();

  await db
    .insert(announcements)
    .values([
      {
        id: "ann-welcome",
        title: "Welcome to Megathon @ CIT — Unified Opportunity & Event Portal",
        body: "Complete your student profile to unlock rule-based skill and academic-year matching across coding contests, hackathons, research challenges, and internships, plus CIT-hosted events at Shri. Parthasarathy Auditorium.",
        category: "General",
        isPinned: true,
        createdByUserId: adminId,
        createdAt: now,
      },
      {
        id: "ann-rubric",
        title: "CIT-Hosted Hackathon Evaluation Rubric Published",
        body: "Projects in CIT-hosted events are scored across Problem Fit (25), Technical Execution (30), Impact (25), and UX & Presentation (20).",
        category: "Judging",
        isPinned: false,
        createdByUserId: adminId,
        createdAt: now,
      },
    ])
    .onConflictDoNothing();

  await db
    .insert(publishedResults)
    .values([
      {
        id: "demo-res-1",
        rank: 1,
        awardTitle: "1st Place Showcase (Illustrative Demo)",
        teamId: demoTeamId,
        submissionId: demoSubId,
        teamName: "Team GridPulse (Demo)",
        projectTitle: "GridPulse — Campus Lab Load Balancer",
        challengeTitle: "Autonomous Campus Energy & Lab Utilization Copilot",
        finalScore: 91,
        summary:
          "Illustrative demo winner entry showing how published showcase results render once organizers finalize judging.",
        isDemo: true,
        publishedAt: now,
      },
      {
        id: "demo-res-2",
        rank: 2,
        awardTitle: "2nd Place Showcase (Illustrative Demo)",
        teamId: null,
        submissionId: null,
        teamName: "Team MozhiLab (Demo)",
        projectTitle: "KuralSTEM — Bilingual Circuit Explorer",
        challengeTitle: "Multilingual STEM Lab Companion for Engineering Freshers",
        finalScore: 87,
        summary:
          "Illustrative demo runner-up entry showcasing Tamil-English engineering lab translations.",
        isDemo: true,
        publishedAt: now,
      },
      {
        id: "demo-res-3",
        rank: 3,
        awardTitle: "3rd Place Showcase (Illustrative Demo)",
        teamId: null,
        submissionId: null,
        teamName: "Team KaveriRoute (Demo)",
        projectTitle: "ShuttleMesh — Kundrathur Transit Planner",
        challengeTitle: "Last-Mile Campus & Suburban Transit Optimizer",
        finalScore: 84,
        summary:
          "Illustrative demo third-place entry highlighting suburban shuttle reliability predictions.",
        isDemo: true,
        publishedAt: now,
      },
    ])
    .onConflictDoNothing();
}
