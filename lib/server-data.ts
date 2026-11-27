import { asc, desc, eq, inArray } from "drizzle-orm";
import { getDb } from "@/db";
import {
  announcements,
  applications,
  auditLogs,
  challenges,
  dismissedRecommendations,
  evaluations,
  eventConfig,
  facultyAssignments,
  facultyRecommendations,
  importLogs,
  judgeAssignments,
  notificationPreferences,
  notifications,
  opportunities,
  opportunityReports,
  opportunitySources,
  publishedResults,
  studentProfiles,
  submissions,
  teamMembers,
  teams,
  uploadedFiles,
  users,
} from "@/db/schema";
import {
  DEFAULT_CODE_OF_CONDUCT_TEXT,
  DEFAULT_FAQS,
  DEFAULT_PRIZES,
  DEFAULT_RUBRIC,
  DEFAULT_RULES_TEXT,
  DEFAULT_TIMELINE,
  FaqItem,
  PrizeTier,
  RubricCriterion,
  SponsorEntry,
  TimelinePhase,
} from "./cit-data";
import { ensureDatabaseReady } from "./bootstrap";
import { AuthUser } from "./auth";
import {
  evaluateOpportunityMatch,
  MatchEvaluation,
  MatchableProfile,
} from "./matching";

export interface ParsedEventConfig {
  id: string;
  eventName: string;
  editionLabel: string;
  tagline: string;
  formatLabel: string;
  datesConfirmed: boolean;
  prizesConfirmed: boolean;
  resultsPublished: boolean;
  showDemoShowcase: boolean;
  registrationOpenAt: string;
  registrationCloseAt: string;
  submissionDeadlineAt: string;
  finaleDateAt: string;
  venueName: string;
  venueConfirmed: boolean;
  organizerContactEmail: string;
  organizerContactPhone: string;
  organizerContactConfirmed: boolean;
  sponsors: SponsorEntry[];
  minTeamSize: number;
  maxTeamSize: number;
  prizes: PrizeTier[];
  timeline: TimelinePhase[];
  rubric: RubricCriterion[];
  rulesText: string;
  codeOfConductText: string;
  faqs: FaqItem[];
  updatedAt: string;
}

export interface ParsedChallenge {
  id: string;
  code: string;
  theme: string;
  title: string;
  summary: string;
  problemStatement: string;
  requirements: string[];
  deliverables: string[];
  evaluationCriteria: string[];
  difficulty: string;
  isSample: boolean;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
}

export interface ParsedOpportunity {
  id: string;
  slug: string;
  title: string;
  organizer: string;
  sourceId: string | null;
  sourceName: string;
  sourceUrl: string;
  applyUrl: string;
  category: string;
  domain: string;
  description: string;
  requiredSkills: string[];
  eligibilitySummary: string;
  eligibilityConfirmed: boolean;
  eligibleYears: string[];
  eligibleDepartments: string[];
  experienceLevel: string;
  registrationDeadlineAt: string;
  eventStartAt: string;
  eventEndAt: string;
  timezone: string;
  mode: string;
  venue: string;
  location: string;
  participationFormat: string;
  minTeamSize: number;
  maxTeamSize: number;
  isFree: boolean;
  feeAmount: string;
  rewardSummary: string;
  checklist: string[];
  requiredDocs: string[];
  contactInfo: string;
  verificationStatus: string;
  isCitHosted: boolean;
  isDemo: boolean;
  lastCheckedAt: string;
  createdAt: string;
  updatedAt: string;
  match?: MatchEvaluation;
  userApplication?: {
    id: string;
    status: string;
    verificationType: string;
    notes: string;
    appliedAt: string | null;
    projectUrl: string;
    outcomeSummary: string;
    certificateFileId: string | null;
    updatedAt: string;
  } | null;
  facultyRec?: {
    id: string;
    facultyName: string;
    note: string;
    guidance: string;
    createdAt: string;
  } | null;
}

function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function parseEventConfig(
  row: typeof eventConfig.$inferSelect | undefined
): ParsedEventConfig {
  if (!row) {
    return {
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
      sponsors: [],
      minTeamSize: 2,
      maxTeamSize: 4,
      prizes: DEFAULT_PRIZES,
      timeline: DEFAULT_TIMELINE,
      rubric: DEFAULT_RUBRIC,
      rulesText: DEFAULT_RULES_TEXT,
      codeOfConductText: DEFAULT_CODE_OF_CONDUCT_TEXT,
      faqs: DEFAULT_FAQS,
      updatedAt: new Date().toISOString(),
    };
  }

  return {
    id: row.id,
    eventName: row.eventName,
    editionLabel: row.editionLabel,
    tagline: row.tagline,
    formatLabel: row.formatLabel,
    datesConfirmed: row.datesConfirmed,
    prizesConfirmed: row.prizesConfirmed,
    resultsPublished: row.resultsPublished,
    showDemoShowcase: row.showDemoShowcase,
    registrationOpenAt: row.registrationOpenAt,
    registrationCloseAt: row.registrationCloseAt,
    submissionDeadlineAt: row.submissionDeadlineAt,
    finaleDateAt: row.finaleDateAt,
    venueName: row.venueName,
    venueConfirmed: row.venueConfirmed,
    organizerContactEmail: row.organizerContactEmail,
    organizerContactPhone: row.organizerContactPhone,
    organizerContactConfirmed: row.organizerContactConfirmed,
    sponsors: safeJsonParse<SponsorEntry[]>(row.sponsorsJson, []),
    minTeamSize: row.minTeamSize,
    maxTeamSize: row.maxTeamSize,
    prizes: safeJsonParse<PrizeTier[]>(row.prizesJson, DEFAULT_PRIZES),
    timeline: safeJsonParse<TimelinePhase[]>(row.timelineJson, DEFAULT_TIMELINE),
    rubric: safeJsonParse<RubricCriterion[]>(row.rubricJson, DEFAULT_RUBRIC),
    rulesText: row.rulesText,
    codeOfConductText: row.codeOfConductText,
    faqs: safeJsonParse<FaqItem[]>(row.faqsJson, DEFAULT_FAQS),
    updatedAt: row.updatedAt,
  };
}

export function parseChallenge(
  row: typeof challenges.$inferSelect
): ParsedChallenge {
  return {
    id: row.id,
    code: row.code,
    theme: row.theme,
    title: row.title,
    summary: row.summary,
    problemStatement: row.problemStatement,
    requirements: safeJsonParse<string[]>(row.requirementsJson, []),
    deliverables: safeJsonParse<string[]>(row.deliverablesJson, []),
    evaluationCriteria: safeJsonParse<string[]>(
      row.evaluationCriteriaJson,
      []
    ),
    difficulty: row.difficulty,
    isSample: row.isSample,
    isActive: row.isActive,
    sortOrder: row.sortOrder,
    createdAt: row.createdAt,
  };
}

export function parseOpportunity(
  row: typeof opportunities.$inferSelect
): ParsedOpportunity {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    organizer: row.organizer,
    sourceId: row.sourceId,
    sourceName: row.sourceName,
    sourceUrl: row.sourceUrl,
    applyUrl: row.applyUrl,
    category: row.category,
    domain: row.domain,
    description: row.description,
    requiredSkills: safeJsonParse<string[]>(row.requiredSkillsJson, []),
    eligibilitySummary: row.eligibilitySummary,
    eligibilityConfirmed: row.eligibilityConfirmed,
    eligibleYears: safeJsonParse<string[]>(row.eligibleYearsJson, []),
    eligibleDepartments: safeJsonParse<string[]>(
      row.eligibleDepartmentsJson,
      []
    ),
    experienceLevel: row.experienceLevel,
    registrationDeadlineAt: row.registrationDeadlineAt,
    eventStartAt: row.eventStartAt,
    eventEndAt: row.eventEndAt,
    timezone: row.timezone,
    mode: row.mode,
    venue: row.venue,
    location: row.location,
    participationFormat: row.participationFormat,
    minTeamSize: row.minTeamSize,
    maxTeamSize: row.maxTeamSize,
    isFree: row.isFree,
    feeAmount: row.feeAmount,
    rewardSummary: row.rewardSummary,
    checklist: safeJsonParse<string[]>(row.checklistJson, []),
    requiredDocs: safeJsonParse<string[]>(row.requiredDocsJson, []),
    contactInfo: row.contactInfo,
    verificationStatus: row.verificationStatus,
    isCitHosted: row.isCitHosted,
    isDemo: row.isDemo,
    lastCheckedAt: row.lastCheckedAt,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export async function getEventConfig(): Promise<ParsedEventConfig> {
  await ensureDatabaseReady();
  const db = getDb();
  const rows = await db
    .select()
    .from(eventConfig)
    .where(eq(eventConfig.id, "default"))
    .limit(1);
  return parseEventConfig(rows[0]);
}

export async function getStudentProfileForMatch(
  user: AuthUser
): Promise<{
  matchable: MatchableProfile;
  raw: typeof studentProfiles.$inferSelect | null;
}> {
  const db = getDb();
  const rows = await db
    .select()
    .from(studentProfiles)
    .where(eq(studentProfiles.userId, user.id))
    .limit(1);
  const p = rows[0] ?? null;

  return {
    raw: p,
    matchable: {
      department: user.department,
      academicYear: user.yearOfStudy,
      skills: p ? safeJsonParse<string[]>(p.skillsJson, []) : [],
      interests: p ? safeJsonParse<string[]>(p.interestsJson, []) : [],
      preferredDomains: p
        ? safeJsonParse<string[]>(p.preferredDomainsJson, [])
        : [],
      experienceLevel: p?.experienceLevel ?? "Intermediate",
      preferredTypes: p
        ? safeJsonParse<string[]>(p.preferredTypesJson, [])
        : [],
      preferredMode: p?.preferredMode ?? "Any",
      preferredLocation: p?.preferredLocation ?? "",
    },
  };
}

export async function getEnrichedOpportunities(
  user: AuthUser | null,
  includeArchived = false
): Promise<ParsedOpportunity[]> {
  await ensureDatabaseReady();
  const db = getDb();

  const [oppRows, recRows, facultyUsers] = await Promise.all([
    db
      .select()
      .from(opportunities)
      .orderBy(asc(opportunities.registrationDeadlineAt)),
    db.select().from(facultyRecommendations).orderBy(desc(facultyRecommendations.createdAt)),
    db
      .select({ id: users.id, fullName: users.fullName })
      .from(users)
      .where(inArray(users.role, ["faculty", "admin"])),
  ]);

  const visibleOpps = includeArchived
    ? oppRows
    : oppRows.filter((o) => o.verificationStatus !== "archived");

  let profile: MatchableProfile | null = null;
  let userApps: (typeof applications.$inferSelect)[] = [];
  if (user) {
    const [profData, appRows] = await Promise.all([
      getStudentProfileForMatch(user),
      db
        .select()
        .from(applications)
        .where(eq(applications.userId, user.id)),
    ]);
    profile = profData.matchable;
    userApps = appRows;
  }

  return visibleOpps.map((row) => {
    const parsed = parseOpportunity(row);
    const match = evaluateOpportunityMatch(parsed, profile);
    const app = userApps.find((a) => a.opportunityId === row.id) ?? null;

    // Find relevant faculty recommendation for this student (or general display)
    const rec = recRows.find((r) => {
      if (r.opportunityId !== row.id) return false;
      if (!user) return r.targetType === "department";
      if (r.targetType === "student") return r.targetUserId === user.id;
      if (r.targetType === "department" || r.targetType === "cohort") {
        const deptOk =
          !r.targetDepartment ||
          r.targetDepartment === "ALL" ||
          user.department
            .toLowerCase()
            .includes(r.targetDepartment.toLowerCase()) ||
          r.targetDepartment
            .toLowerCase()
            .includes(user.department.toLowerCase());
        const yearOk =
          !r.targetYear ||
          r.targetYear === "ALL" ||
          r.targetYear === user.yearOfStudy;
        return deptOk && yearOk;
      }
      return false;
    });

    const facUser = rec
      ? facultyUsers.find((f) => f.id === rec.facultyUserId)
      : null;

    return {
      ...parsed,
      match,
      userApplication: app
        ? {
            id: app.id,
            status: app.status,
            verificationType: app.verificationType,
            notes: app.notes,
            appliedAt: app.appliedAt,
            projectUrl: app.projectUrl,
            outcomeSummary: app.outcomeSummary,
            certificateFileId: app.certificateFileId,
            updatedAt: app.updatedAt,
          }
        : null,
      facultyRec: rec
        ? {
            id: rec.id,
            facultyName: facUser?.fullName ?? "CIT Faculty",
            note: rec.note,
            guidance: rec.guidance,
            createdAt: rec.createdAt,
          }
        : null,
    };
  });
}

export async function getOpportunityByIdOrSlug(
  idOrSlug: string,
  user: AuthUser | null
): Promise<ParsedOpportunity | null> {
  const all = await getEnrichedOpportunities(user, true);
  return (
    all.find((o) => o.id === idOrSlug || o.slug === idOrSlug) ?? null
  );
}

export async function getPublicPlatformData() {
  await ensureDatabaseReady();
  const db = getDb();

  const [configRows, challengeRows, announcementRows, resultRows, opps] =
    await Promise.all([
      db
        .select()
        .from(eventConfig)
        .where(eq(eventConfig.id, "default"))
        .limit(1),
      db
        .select()
        .from(challenges)
        .where(eq(challenges.isActive, true))
        .orderBy(asc(challenges.sortOrder), asc(challenges.createdAt)),
      db
        .select()
        .from(announcements)
        .orderBy(desc(announcements.isPinned), desc(announcements.createdAt)),
      db.select().from(publishedResults).orderBy(asc(publishedResults.rank)),
      getEnrichedOpportunities(null, false),
    ]);

  const config = parseEventConfig(configRows[0]);
  const officialResults = resultRows.filter((r) => !r.isDemo);
  const demoResults = resultRows.filter((r) => r.isDemo);

  return {
    config,
    challenges: challengeRows.map(parseChallenge),
    announcements: announcementRows,
    officialResults: config.resultsPublished ? officialResults : [],
    demoResults: config.showDemoShowcase ? demoResults : [],
    opportunities: opps,
  };
}

export async function getStudentDashboardData(user: AuthUser) {
  await ensureDatabaseReady();
  const db = getDb();

  const [
    allOpps,
    profileData,
    dismissedRows,
    notifRows,
    prefRows,
    announcementRows,
    config,
  ] = await Promise.all([
    getEnrichedOpportunities(user, false),
    getStudentProfileForMatch(user),
    db
      .select({ opportunityId: dismissedRecommendations.opportunityId })
      .from(dismissedRecommendations)
      .where(eq(dismissedRecommendations.userId, user.id)),
    db
      .select()
      .from(notifications)
      .where(eq(notifications.userId, user.id))
      .orderBy(desc(notifications.createdAt))
      .limit(25),
    db
      .select()
      .from(notificationPreferences)
      .where(eq(notificationPreferences.userId, user.id))
      .limit(1),
    db
      .select()
      .from(announcements)
      .orderBy(desc(announcements.isPinned), desc(announcements.createdAt))
      .limit(5),
    getEventConfig(),
  ]);

  const dismissedSet = new Set(dismissedRows.map((d) => d.opportunityId));

  const recommended = allOpps
    .filter(
      (o) =>
        !dismissedSet.has(o.id) &&
        o.match?.eligibilityStatus !== "ineligible"
    )
    .sort((a, b) => (b.match?.score ?? 0) - (a.match?.score ?? 0))
    .slice(0, 6);

  const tracked = allOpps.filter((o) => Boolean(o.userApplication));
  const facultyRecommended = allOpps.filter((o) => Boolean(o.facultyRec));
  const approachingDeadlines = [...allOpps]
    .filter((o) => new Date(o.registrationDeadlineAt).getTime() > Date.now())
    .sort(
      (a, b) =>
        new Date(a.registrationDeadlineAt).getTime() -
        new Date(b.registrationDeadlineAt).getTime()
    )
    .slice(0, 6);

  return {
    user,
    config,
    profile: profileData.raw,
    matchableProfile: profileData.matchable,
    profileCompleted: Boolean(
      profileData.raw?.profileCompleted &&
        profileData.matchable.skills.length > 0
    ),
    recommended,
    tracked,
    facultyRecommended,
    approachingDeadlines,
    notifications: notifRows,
    unreadCount: notifRows.filter((n) => !n.isRead && !n.isObsolete).length,
    preferences: prefRows[0] ?? null,
    announcements: announcementRows,
  };
}

export async function getFacultyDashboardData(user: AuthUser) {
  await ensureDatabaseReady();
  const db = getDb();

  const [assignments, allStudents, allProfiles, allApps, allOpps, allRecs, fileRows] =
    await Promise.all([
      user.role === "admin"
        ? db.select().from(facultyAssignments)
        : db
            .select()
            .from(facultyAssignments)
            .where(eq(facultyAssignments.facultyUserId, user.id)),
      db
        .select({
          id: users.id,
          fullName: users.fullName,
          email: users.email,
          department: users.department,
          yearOfStudy: users.yearOfStudy,
          registrationCode: users.registrationCode,
        })
        .from(users)
        .where(eq(users.role, "student")),
      db.select().from(studentProfiles),
      db.select().from(applications),
      getEnrichedOpportunities(null, false),
      db
        .select()
        .from(facultyRecommendations)
        .orderBy(desc(facultyRecommendations.createdAt)),
      db
        .select({
          id: uploadedFiles.id,
          filename: uploadedFiles.filename,
          byteSize: uploadedFiles.byteSize,
        })
        .from(uploadedFiles),
    ]);

  // Scope students strictly to assigned departments/years (unless admin)
  const authorizedStudents =
    user.role === "admin"
      ? allStudents
      : allStudents.filter((st) =>
          assignments.some((a) => {
            const deptOk =
              a.department === "ALL" ||
              st.department
                .toLowerCase()
                .includes(a.department.toLowerCase()) ||
              a.department
                .toLowerCase()
                .includes(st.department.toLowerCase());
            const yearOk =
              a.academicYear === "ALL" || a.academicYear === st.yearOfStudy;
            return deptOk && yearOk;
          })
        );

  const authorizedIds = new Set(authorizedStudents.map((s) => s.id));
  const scopedApps = allApps.filter((a) => authorizedIds.has(a.userId));

  const studentRows = authorizedStudents.map((st) => {
    const prof = allProfiles.find((p) => p.userId === st.id);
    const stApps = scopedApps.filter((a) => a.userId === st.id);
    const activeCount = stApps.filter((a) =>
      ["Preparing", "Applied", "Shortlisted", "Participating"].includes(
        a.status
      )
    ).length;
    const completedCount = stApps.filter((a) => a.status === "Completed").length;
    return {
      ...st,
      skills: prof ? safeJsonParse<string[]>(prof.skillsJson, []) : [],
      profileCompleted: Boolean(prof?.profileCompleted),
      trackedCount: stApps.length,
      activeCount,
      completedCount,
      needsSupport: stApps.length === 0 || !prof?.profileCompleted,
    };
  });

  const detailedParticipation = scopedApps.map((app) => {
    const st = authorizedStudents.find((s) => s.id === app.userId);
    const opp = allOpps.find((o) => o.id === app.opportunityId);
    const cert = app.certificateFileId
      ? fileRows.find((f) => f.id === app.certificateFileId) ?? null
      : null;
    return {
      applicationId: app.id,
      studentId: app.userId,
      studentName: st?.fullName ?? "Student",
      studentRegCode: st?.registrationCode ?? "",
      department: st?.department ?? "",
      yearOfStudy: st?.yearOfStudy ?? "",
      opportunityId: app.opportunityId,
      opportunityTitle: opp?.title ?? "Opportunity",
      category: opp?.category ?? "",
      domain: opp?.domain ?? "",
      deadlineAt: opp?.registrationDeadlineAt ?? "",
      status: app.status,
      verificationType: app.verificationType,
      notes: app.notes,
      projectUrl: app.projectUrl,
      outcomeSummary: app.outcomeSummary,
      certificateFile: cert,
      updatedAt: app.updatedAt,
    };
  });

  const myRecommendations =
    user.role === "admin"
      ? allRecs
      : allRecs.filter((r) => r.facultyUserId === user.id);

  return {
    user,
    assignments,
    students: studentRows,
    opportunities: allOpps,
    participation: detailedParticipation,
    recommendations: myRecommendations.map((r) => ({
      ...r,
      opportunityTitle:
        allOpps.find((o) => o.id === r.opportunityId)?.title ?? "Opportunity",
    })),
  };
}

export async function getParticipantDashboardData(user: AuthUser) {
  await ensureDatabaseReady();
  const db = getDb();
  const [config, challengeRows, announcementRows, memberRow] =
    await Promise.all([
      getEventConfig(),
      db
        .select()
        .from(challenges)
        .where(eq(challenges.isActive, true))
        .orderBy(asc(challenges.sortOrder)),
      db
        .select()
        .from(announcements)
        .orderBy(desc(announcements.isPinned), desc(announcements.createdAt)),
      db
        .select()
        .from(teamMembers)
        .where(eq(teamMembers.userId, user.id))
        .limit(1),
    ]);

  const parsedChallenges = challengeRows.map(parseChallenge);
  const submissionDeadlinePassed = Boolean(
    config.datesConfirmed &&
      config.submissionDeadlineAt &&
      !Number.isNaN(new Date(config.submissionDeadlineAt).getTime()) &&
      Date.now() > new Date(config.submissionDeadlineAt).getTime()
  );
  const membership = memberRow[0];

  if (!membership) {
    return {
      user,
      config,
      challenges: parsedChallenges,
      submissionDeadlinePassed,
      announcements: announcementRows,
      team: null,
      submission: null,
    };
  }

  const [teamRow, memberRows, submissionRow] = await Promise.all([
    db.select().from(teams).where(eq(teams.id, membership.teamId)).limit(1),
    db
      .select({
        id: users.id,
        fullName: users.fullName,
        email: users.email,
        college: users.college,
        department: users.department,
        yearOfStudy: users.yearOfStudy,
        registrationCode: users.registrationCode,
        joinedAt: teamMembers.joinedAt,
      })
      .from(teamMembers)
      .innerJoin(users, eq(teamMembers.userId, users.id))
      .where(eq(teamMembers.teamId, membership.teamId))
      .orderBy(asc(teamMembers.joinedAt)),
    db
      .select()
      .from(submissions)
      .where(eq(submissions.teamId, membership.teamId))
      .limit(1),
  ]);

  const team = teamRow[0] ?? null;
  const sub = submissionRow[0] ?? null;
  let uploadedFile: {
    id: string;
    filename: string;
    mimeType: string;
    byteSize: number;
    createdAt: string;
  } | null = null;

  if (sub?.presentationFileId) {
    const fileRows = await db
      .select({
        id: uploadedFiles.id,
        filename: uploadedFiles.filename,
        mimeType: uploadedFiles.mimeType,
        byteSize: uploadedFiles.byteSize,
        createdAt: uploadedFiles.createdAt,
      })
      .from(uploadedFiles)
      .where(eq(uploadedFiles.id, sub.presentationFileId))
      .limit(1);
    uploadedFile = fileRows[0] ?? null;
  }

  return {
    user,
    config,
    challenges: parsedChallenges,
    submissionDeadlinePassed,
    announcements: announcementRows,
    team: team
      ? {
          ...team,
          members: memberRows,
          selectedChallenge:
            parsedChallenges.find((c) => c.id === team.challengeId) ?? null,
        }
      : null,
    submission: sub
      ? {
          ...sub,
          techStack: safeJsonParse<string[]>(sub.techStackJson, []),
          presentationFile: uploadedFile,
        }
      : null,
  };
}

export async function getJudgeDashboardData(user: AuthUser) {
  await ensureDatabaseReady();
  const db = getDb();
  const config = await getEventConfig();

  const assignedRows =
    user.role === "admin"
      ? await db.select().from(submissions)
      : await db
          .select({ submission: submissions })
          .from(judgeAssignments)
          .innerJoin(
            submissions,
            eq(judgeAssignments.submissionId, submissions.id)
          )
          .where(eq(judgeAssignments.judgeUserId, user.id));

  const subList =
    user.role === "admin"
      ? (assignedRows as (typeof submissions.$inferSelect)[])
      : (assignedRows as { submission: typeof submissions.$inferSelect }[]).map(
          (r) => r.submission
        );

  if (subList.length === 0) {
    return { user, config, items: [] };
  }

  const teamIds = [...new Set(subList.map((s) => s.teamId))];
  const challengeIds = [...new Set(subList.map((s) => s.challengeId))];
  const fileIds = subList
    .map((s) => s.presentationFileId)
    .filter((id): id is string => Boolean(id));
  const subIds = subList.map((s) => s.id);

  const [teamRows, challengeRows, fileRows, evalRows, memberCountRows] =
    await Promise.all([
      db.select().from(teams).where(inArray(teams.id, teamIds)),
      db.select().from(challenges).where(inArray(challenges.id, challengeIds)),
      fileIds.length
        ? db
            .select({
              id: uploadedFiles.id,
              filename: uploadedFiles.filename,
              byteSize: uploadedFiles.byteSize,
            })
            .from(uploadedFiles)
            .where(inArray(uploadedFiles.id, fileIds))
        : Promise.resolve([]),
      db
        .select()
        .from(evaluations)
        .where(inArray(evaluations.submissionId, subIds)),
      db.select().from(teamMembers).where(inArray(teamMembers.teamId, teamIds)),
    ]);

  const items = subList.map((sub) => {
    const team = teamRows.find((t) => t.id === sub.teamId);
    const challenge = challengeRows.find((c) => c.id === sub.challengeId);
    const file = fileRows.find((f) => f.id === sub.presentationFileId) ?? null;
    const myEval =
      evalRows.find(
        (e) => e.submissionId === sub.id && e.judgeUserId === user.id
      ) ?? null;
    const memberCount = memberCountRows.filter(
      (m) => m.teamId === sub.teamId
    ).length;

    return {
      id: sub.id,
      title: sub.title,
      description: sub.description,
      techStack: safeJsonParse<string[]>(sub.techStackJson, []),
      repoUrl: sub.repoUrl,
      demoUrl: sub.demoUrl,
      status: sub.status,
      submittedAt: sub.submittedAt,
      updatedAt: sub.updatedAt,
      isDemo: sub.isDemo,
      presentationFile: file,
      team: team
        ? {
            id: team.id,
            name: team.name,
            shortlistStatus: team.shortlistStatus,
            memberCount,
          }
        : null,
      challenge: challenge
        ? {
            id: challenge.id,
            code: challenge.code,
            theme: challenge.theme,
            title: challenge.title,
          }
        : null,
      myEvaluation: myEval
        ? {
            id: myEval.id,
            rubricScores: safeJsonParse<Record<string, number>>(
              myEval.rubricScoresJson,
              {}
            ),
            totalScore: myEval.totalScore,
            feedback: myEval.feedback,
            status: myEval.status,
            updatedAt: myEval.updatedAt,
          }
        : null,
    };
  });

  return { user, config, items };
}

export async function getAdminDashboardData() {
  await ensureDatabaseReady();
  const db = getDb();

  const [
    config,
    challengeRows,
    userRows,
    teamRows,
    memberRows,
    submissionRows,
    fileRows,
    assignmentRows,
    evalRows,
    announcementRows,
    resultRows,
    allOpportunities,
    sourceRows,
    logRows,
    reportRows,
    facAssignRows,
    auditRows,
  ] = await Promise.all([
    getEventConfig(),
    db
      .select()
      .from(challenges)
      .orderBy(asc(challenges.sortOrder), asc(challenges.createdAt)),
    db
      .select({
        id: users.id,
        email: users.email,
        role: users.role,
        fullName: users.fullName,
        college: users.college,
        department: users.department,
        yearOfStudy: users.yearOfStudy,
        phone: users.phone,
        registrationCode: users.registrationCode,
        createdAt: users.createdAt,
      })
      .from(users)
      .orderBy(desc(users.createdAt)),
    db.select().from(teams).orderBy(desc(teams.createdAt)),
    db.select().from(teamMembers),
    db.select().from(submissions).orderBy(desc(submissions.updatedAt)),
    db
      .select({
        id: uploadedFiles.id,
        filename: uploadedFiles.filename,
        byteSize: uploadedFiles.byteSize,
      })
      .from(uploadedFiles),
    db.select().from(judgeAssignments),
    db.select().from(evaluations),
    db
      .select()
      .from(announcements)
      .orderBy(desc(announcements.isPinned), desc(announcements.createdAt)),
    db.select().from(publishedResults).orderBy(asc(publishedResults.rank)),
    getEnrichedOpportunities(null, true),
    db.select().from(opportunitySources).orderBy(asc(opportunitySources.createdAt)),
    db.select().from(importLogs).orderBy(desc(importLogs.createdAt)).limit(25),
    db.select().from(opportunityReports).orderBy(desc(opportunityReports.createdAt)),
    db.select().from(facultyAssignments),
    db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(40),
  ]);

  const parsedChallenges = challengeRows.map(parseChallenge);

  const enrichedTeams = teamRows.map((team) => {
    const members = memberRows
      .filter((m) => m.teamId === team.id)
      .map((m) => userRows.find((u) => u.id === m.userId))
      .filter((u): u is NonNullable<typeof u> => Boolean(u));
    const challenge =
      parsedChallenges.find((c) => c.id === team.challengeId) ?? null;
    const sub = submissionRows.find((s) => s.teamId === team.id) ?? null;
    return {
      ...team,
      members,
      challenge,
      submissionStatus: sub?.status ?? "none",
    };
  });

  const enrichedSubmissions = submissionRows.map((sub) => {
    const team = teamRows.find((t) => t.id === sub.teamId);
    const challenge = parsedChallenges.find((c) => c.id === sub.challengeId);
    const file = fileRows.find((f) => f.id === sub.presentationFileId) ?? null;
    const assignedJudgeIds = assignmentRows
      .filter((a) => a.submissionId === sub.id)
      .map((a) => a.judgeUserId);
    const subEvals = evalRows.filter((e) => e.submissionId === sub.id);
    const finalEvals = subEvals.filter((e) => e.status === "final");
    const avgScore =
      finalEvals.length > 0
        ? Math.round(
            finalEvals.reduce((acc, cur) => acc + cur.totalScore, 0) /
              finalEvals.length
          )
        : subEvals.length > 0
          ? Math.round(
              subEvals.reduce((acc, cur) => acc + cur.totalScore, 0) /
                subEvals.length
            )
          : null;

    return {
      id: sub.id,
      teamId: sub.teamId,
      teamName: team?.name ?? "Unknown Team",
      shortlistStatus: team?.shortlistStatus ?? "registered",
      challengeId: sub.challengeId,
      challengeTitle: challenge?.title ?? "Unknown Challenge",
      challengeCode: challenge?.code ?? "",
      title: sub.title,
      description: sub.description,
      techStack: safeJsonParse<string[]>(sub.techStackJson, []),
      repoUrl: sub.repoUrl,
      demoUrl: sub.demoUrl,
      presentationFile: file,
      status: sub.status,
      submittedAt: sub.submittedAt,
      updatedAt: sub.updatedAt,
      isDemo: sub.isDemo,
      assignedJudgeIds,
      evaluationsCount: subEvals.length,
      finalEvaluationsCount: finalEvals.length,
      averageScore: avgScore,
    };
  });

  return {
    config,
    challenges: parsedChallenges,
    users: userRows,
    judges: userRows.filter((u) => u.role === "judge" || u.role === "admin"),
    facultyUsers: userRows.filter((u) => u.role === "faculty"),
    facultyAssignments: facAssignRows,
    teams: enrichedTeams,
    submissions: enrichedSubmissions,
    announcements: announcementRows,
    publishedResults: resultRows,
    opportunities: allOpportunities,
    sources: sourceRows,
    importLogs: logRows,
    reports: reportRows,
    auditLogs: auditRows,
  };
}
