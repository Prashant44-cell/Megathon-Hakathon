import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import {
  announcements,
  applications,
  auditLogs,
  challenges,
  eventConfig,
  facultyAssignments,
  importLogs,
  judgeAssignments,
  notifications,
  opportunities,
  opportunityReports,
  opportunitySources,
  publishedResults,
  submissions,
  teams,
  users,
} from "@/db/schema";
import {
  closeExpiredOpportunities,
  computeDedupKey,
  importOpportunitiesBatch,
  RawOpportunityRecord,
  slugify,
} from "@/lib/ingestion";
import { runDeadlineReminderSweep } from "@/lib/notifications";
import {
  assertSameOrigin,
  generateRegistrationCode,
  generateSaltHex,
  getCurrentUserFromRequest,
  hashPassword,
} from "@/lib/auth";
import { getAdminDashboardData } from "@/lib/server-data";

export const dynamic = "force-dynamic";

const updateConfigSchema = z.object({
  action: z.literal("updateConfig"),
  eventName: z.string().trim().min(2).max(100),
  editionLabel: z.string().trim().min(2).max(120),
  tagline: z.string().trim().min(5).max(240),
  formatLabel: z.string().trim().min(2).max(120),
  datesConfirmed: z.boolean(),
  prizesConfirmed: z.boolean(),
  resultsPublished: z.boolean(),
  showDemoShowcase: z.boolean(),
  registrationOpenAt: z.string().trim().max(40),
  registrationCloseAt: z.string().trim().max(40),
  submissionDeadlineAt: z.string().trim().max(40),
  finaleDateAt: z.string().trim().max(40),
  venueName: z.string().trim().min(3).max(240),
  venueConfirmed: z.boolean(),
  organizerContactEmail: z.string().trim().max(120),
  organizerContactPhone: z.string().trim().max(40),
  organizerContactConfirmed: z.boolean(),
  minTeamSize: z.number().int().min(1).max(6),
  maxTeamSize: z.number().int().min(1).max(8),
  prizes: z.array(
    z.object({
      place: z.string().trim().min(2).max(100),
      rank: z.number().int().min(1).max(10),
      amount: z.string().trim().min(1).max(60),
      statusLabel: z.enum(["Proposed", "Confirmed"]),
      benefits: z.array(z.string().trim().min(1).max(200)).min(1),
    })
  ),
  timeline: z.array(
    z.object({
      id: z.string().trim().min(1),
      step: z.number().int().min(1).max(12),
      title: z.string().trim().min(2).max(100),
      dateLabel: z.string().trim().min(2).max(80),
      status: z.enum(["upcoming", "active", "completed", "tba"]),
      description: z.string().trim().min(2).max(400),
      deliverable: z.string().trim().min(2).max(200),
    })
  ),
  sponsors: z.array(
    z.object({
      name: z.string().trim().min(1).max(120),
      tier: z.string().trim().min(1).max(80),
      status: z.enum(["Proposed", "Confirmed"]),
    })
  ),
  rulesText: z.string().trim().min(10).max(8000),
  codeOfConductText: z.string().trim().min(10).max(8000),
});

const upsertChallengeSchema = z.object({
  action: z.literal("upsertChallenge"),
  id: z.string().trim().optional(),
  code: z.string().trim().min(2).max(30),
  theme: z.string().trim().min(2).max(80),
  title: z.string().trim().min(3).max(140),
  summary: z.string().trim().min(10).max(500),
  problemStatement: z.string().trim().min(10).max(4000),
  requirements: z.array(z.string().trim().min(2).max(300)).min(1),
  deliverables: z.array(z.string().trim().min(2).max(300)).min(1),
  evaluationCriteria: z.array(z.string().trim().min(2).max(300)).min(1),
  difficulty: z.enum([
    "Beginner-Friendly",
    "Intermediate",
    "Advanced",
    "All Levels",
  ]),
  isSample: z.boolean(),
  isActive: z.boolean(),
});

const createAnnouncementSchema = z.object({
  action: z.literal("createAnnouncement"),
  title: z.string().trim().min(3).max(140),
  body: z.string().trim().min(5).max(2000),
  category: z.enum(["Schedule", "Rules", "Judging", "General"]),
  isPinned: z.boolean(),
});

const createJudgeSchema = z.object({
  action: z.literal("createJudge"),
  fullName: z.string().trim().min(2).max(80),
  email: z
    .string()
    .trim()
    .email()
    .transform((v) => v.toLowerCase()),
  department: z.string().trim().min(2).max(100),
  password: z.string().min(8).max(128),
});

export async function GET(req: Request) {
  const user = await getCurrentUserFromRequest(req);
  if (!user) {
    return Response.json({ error: "Authentication required." }, { status: 401 });
  }
  if (user.role !== "admin") {
    return Response.json(
      { error: "Organizer administrator access required." },
      { status: 403 }
    );
  }
  const data = await getAdminDashboardData();
  return Response.json(data, {
    status: 200,
    headers: { "Cache-Control": "no-store" },
  });
}

export async function POST(req: Request) {
  try {
    if (!assertSameOrigin(req)) {
      return Response.json({ error: "Invalid request origin." }, { status: 403 });
    }

    const user = await getCurrentUserFromRequest(req);
    if (!user) {
      return Response.json({ error: "Authentication required." }, { status: 401 });
    }
    if (user.role !== "admin") {
      return Response.json(
        { error: "Organizer administrator access required." },
        { status: 403 }
      );
    }

    let rawBody: unknown;
    try {
      rawBody = await req.json();
    } catch {
      return Response.json({ error: "Invalid JSON payload." }, { status: 400 });
    }

    const db = getDb();
    const action = (rawBody as { action?: string })?.action;
    const now = new Date().toISOString();

    if (action === "updateConfig") {
      const parsed = updateConfigSchema.safeParse(rawBody);
      if (!parsed.success) {
        return Response.json(
          { error: parsed.error.issues[0]?.message ?? "Invalid event config." },
          { status: 400 }
        );
      }
      const d = parsed.data;
      if (d.minTeamSize > d.maxTeamSize) {
        return Response.json(
          { error: "Minimum team size cannot exceed maximum team size." },
          { status: 400 }
        );
      }
      const syncedPrizes = d.prizes.map((p) => ({
        ...p,
        statusLabel: d.prizesConfirmed ? ("Confirmed" as const) : ("Proposed" as const),
      }));

      await db
        .update(eventConfig)
        .set({
          eventName: d.eventName,
          editionLabel: d.editionLabel,
          tagline: d.tagline,
          formatLabel: d.formatLabel,
          datesConfirmed: d.datesConfirmed,
          prizesConfirmed: d.prizesConfirmed,
          resultsPublished: d.resultsPublished,
          showDemoShowcase: d.showDemoShowcase,
          registrationOpenAt: d.registrationOpenAt,
          registrationCloseAt: d.registrationCloseAt,
          submissionDeadlineAt: d.submissionDeadlineAt,
          finaleDateAt: d.finaleDateAt,
          venueName: d.venueName,
          venueConfirmed: d.venueConfirmed,
          organizerContactEmail: d.organizerContactEmail,
          organizerContactPhone: d.organizerContactPhone,
          organizerContactConfirmed: d.organizerContactConfirmed,
          minTeamSize: d.minTeamSize,
          maxTeamSize: d.maxTeamSize,
          prizesJson: JSON.stringify(syncedPrizes),
          timelineJson: JSON.stringify(d.timeline),
          sponsorsJson: JSON.stringify(d.sponsors),
          rulesText: d.rulesText,
          codeOfConductText: d.codeOfConductText,
          updatedAt: now,
        })
        .where(eq(eventConfig.id, "default"));

      return Response.json({ ok: true });
    }

    if (action === "upsertChallenge") {
      const parsed = upsertChallengeSchema.safeParse(rawBody);
      if (!parsed.success) {
        return Response.json(
          { error: parsed.error.issues[0]?.message ?? "Invalid challenge fields." },
          { status: 400 }
        );
      }
      const d = parsed.data;
      const challengeId = d.id || `ch-${crypto.randomUUID().slice(0, 8)}`;

      await db
        .insert(challenges)
        .values({
          id: challengeId,
          code: d.code.toUpperCase(),
          theme: d.theme,
          title: d.title,
          summary: d.summary,
          problemStatement: d.problemStatement,
          requirementsJson: JSON.stringify(d.requirements),
          deliverablesJson: JSON.stringify(d.deliverables),
          evaluationCriteriaJson: JSON.stringify(d.evaluationCriteria),
          difficulty: d.difficulty,
          isSample: d.isSample,
          isActive: d.isActive,
          sortOrder: 10,
          createdAt: now,
        })
        .onConflictDoUpdate({
          target: challenges.id,
          set: {
            code: d.code.toUpperCase(),
            theme: d.theme,
            title: d.title,
            summary: d.summary,
            problemStatement: d.problemStatement,
            requirementsJson: JSON.stringify(d.requirements),
            deliverablesJson: JSON.stringify(d.deliverables),
            evaluationCriteriaJson: JSON.stringify(d.evaluationCriteria),
            difficulty: d.difficulty,
            isSample: d.isSample,
            isActive: d.isActive,
          },
        });

      return Response.json({ ok: true, id: challengeId });
    }

    if (action === "deleteChallenge") {
      const challengeId = String((rawBody as { id?: string }).id ?? "");
      if (!challengeId) {
        return Response.json({ error: "Challenge ID required." }, { status: 400 });
      }
      await db.delete(challenges).where(eq(challenges.id, challengeId));
      return Response.json({ ok: true });
    }

    if (action === "createAnnouncement") {
      const parsed = createAnnouncementSchema.safeParse(rawBody);
      if (!parsed.success) {
        return Response.json(
          { error: parsed.error.issues[0]?.message ?? "Invalid announcement." },
          { status: 400 }
        );
      }
      const id = crypto.randomUUID();
      await db.insert(announcements).values({
        id,
        title: parsed.data.title,
        body: parsed.data.body,
        category: parsed.data.category,
        isPinned: parsed.data.isPinned,
        createdByUserId: user.id,
        createdAt: now,
      });
      return Response.json({ ok: true, id }, { status: 201 });
    }

    if (action === "deleteAnnouncement") {
      const id = String((rawBody as { id?: string }).id ?? "");
      if (!id) return Response.json({ error: "ID required." }, { status: 400 });
      await db.delete(announcements).where(eq(announcements.id, id));
      return Response.json({ ok: true });
    }

    if (action === "updateTeamShortlist") {
      const schema = z.object({
        teamId: z.string().trim().min(1),
        shortlistStatus: z.enum(["registered", "shortlisted", "finalist"]),
      });
      const parsed = schema.safeParse(rawBody);
      if (!parsed.success) {
        return Response.json({ error: "Invalid shortlist update." }, { status: 400 });
      }
      await db
        .update(teams)
        .set({ shortlistStatus: parsed.data.shortlistStatus })
        .where(eq(teams.id, parsed.data.teamId));
      return Response.json({ ok: true });
    }

    if (action === "reopenSubmission") {
      const submissionId = String(
        (rawBody as { submissionId?: string }).submissionId ?? ""
      );
      if (!submissionId) {
        return Response.json({ error: "Submission ID required." }, { status: 400 });
      }
      await db
        .update(submissions)
        .set({ status: "draft", updatedAt: now })
        .where(eq(submissions.id, submissionId));
      return Response.json({ ok: true });
    }

    if (action === "createJudge") {
      const parsed = createJudgeSchema.safeParse(rawBody);
      if (!parsed.success) {
        return Response.json(
          { error: parsed.error.issues[0]?.message ?? "Invalid judge details." },
          { status: 400 }
        );
      }
      const existing = await db
        .select({ id: users.id })
        .from(users)
        .where(eq(users.email, parsed.data.email))
        .limit(1);
      if (existing[0]) {
        return Response.json(
          { error: "An account with this email already exists." },
          { status: 409 }
        );
      }
      const salt = generateSaltHex();
      const hash = await hashPassword(parsed.data.password, salt);
      const id = crypto.randomUUID();
      await db.insert(users).values({
        id,
        email: parsed.data.email,
        passwordHash: hash,
        passwordSalt: salt,
        role: "judge",
        fullName: parsed.data.fullName,
        college: "Chennai Institute of Technology",
        department: parsed.data.department,
        yearOfStudy: "Other",
        phone: "",
        registrationCode: generateRegistrationCode(),
        acceptedRulesAt: now,
        createdAt: now,
      });
      return Response.json({ ok: true, id }, { status: 201 });
    }

    if (action === "assignJudge") {
      const schema = z.object({
        judgeUserId: z.string().trim().min(1),
        submissionId: z.string().trim().min(1),
        assigned: z.boolean(),
      });
      const parsed = schema.safeParse(rawBody);
      if (!parsed.success) {
        return Response.json({ error: "Invalid assignment data." }, { status: 400 });
      }
      if (parsed.data.assigned) {
        await db
          .insert(judgeAssignments)
          .values({
            id: crypto.randomUUID(),
            judgeUserId: parsed.data.judgeUserId,
            submissionId: parsed.data.submissionId,
            assignedByUserId: user.id,
            assignedAt: now,
          })
          .onConflictDoNothing();
      } else {
        await db
          .delete(judgeAssignments)
          .where(
            and(
              eq(judgeAssignments.judgeUserId, parsed.data.judgeUserId),
              eq(judgeAssignments.submissionId, parsed.data.submissionId)
            )
          );
      }
      return Response.json({ ok: true });
    }

    if (action === "publishResults") {
      const schema = z.object({
        entries: z
          .array(
            z.object({
              rank: z.number().int().min(1).max(20),
              awardTitle: z.string().trim().min(2).max(100),
              teamId: z.string().trim().nullable().optional(),
              submissionId: z.string().trim().nullable().optional(),
              teamName: z.string().trim().min(2).max(100),
              projectTitle: z.string().trim().min(2).max(140),
              challengeTitle: z.string().trim().min(2).max(140),
              finalScore: z.number().int().min(0).max(100),
              summary: z.string().trim().min(5).max(600),
            })
          )
          .min(1),
        publishLive: z.boolean(),
      });
      const parsed = schema.safeParse(rawBody);
      if (!parsed.success) {
        return Response.json(
          { error: parsed.error.issues[0]?.message ?? "Invalid result entries." },
          { status: 400 }
        );
      }

      // Replace only official non-demo results while leaving illustrative demo rows distinct
      await db.delete(publishedResults).where(eq(publishedResults.isDemo, false));

      for (const entry of parsed.data.entries) {
        await db.insert(publishedResults).values({
          id: crypto.randomUUID(),
          rank: entry.rank,
          awardTitle: entry.awardTitle,
          teamId: entry.teamId ?? null,
          submissionId: entry.submissionId ?? null,
          teamName: entry.teamName,
          projectTitle: entry.projectTitle,
          challengeTitle: entry.challengeTitle,
          finalScore: entry.finalScore,
          summary: entry.summary,
          isDemo: false,
          publishedAt: now,
        });
      }

      await db
        .update(eventConfig)
        .set({
          resultsPublished: parsed.data.publishLive,
          updatedAt: now,
        })
        .where(eq(eventConfig.id, "default"));

      return Response.json({ ok: true });
    }

    if (action === "upsertOpportunity") {
      const schema = z.object({
        id: z.string().trim().optional(),
        title: z.string().trim().min(3).max(160),
        organizer: z.string().trim().min(2).max(120),
        sourceName: z.string().trim().min(2).max(100).default("Admin Curated"),
        sourceUrl: z.string().trim().min(4).max(400),
        applyUrl: z.string().trim().min(1).max(400),
        category: z.enum([
          "Coding Contest",
          "Hackathon",
          "Research Challenge",
          "Internship",
        ]),
        domain: z.string().trim().min(2).max(80),
        description: z.string().trim().min(10).max(4000),
        requiredSkills: z.array(z.string().trim()).default([]),
        eligibilitySummary: z.string().trim().min(3).max(500),
        eligibilityConfirmed: z.boolean().default(false),
        eligibleYears: z.array(z.string().trim()).default([]),
        eligibleDepartments: z.array(z.string().trim()).default([]),
        experienceLevel: z.string().trim().default("All Levels"),
        registrationDeadlineAt: z.string().trim().min(8),
        eventStartAt: z.string().trim().default(""),
        eventEndAt: z.string().trim().default(""),
        timezone: z.string().trim().default("Asia/Kolkata (IST)"),
        mode: z.enum(["Online", "Offline", "Hybrid"]).default("Online"),
        venue: z.string().trim().default(""),
        location: z.string().trim().default("Online"),
        participationFormat: z
          .enum(["Individual", "Team", "Both"])
          .default("Individual"),
        minTeamSize: z.number().int().min(1).max(10).default(1),
        maxTeamSize: z.number().int().min(1).max(10).default(1),
        isFree: z.boolean().default(true),
        feeAmount: z.string().trim().default("Free"),
        rewardSummary: z.string().trim().default(""),
        checklist: z.array(z.string().trim()).default([]),
        requiredDocs: z.array(z.string().trim()).default([]),
        contactInfo: z.string().trim().default(""),
        verificationStatus: z
          .enum(["verified", "pending", "stale", "archived"])
          .default("verified"),
        isCitHosted: z.boolean().default(false),
        isDemo: z.boolean().default(false),
      });
      const parsed = schema.safeParse(rawBody);
      if (!parsed.success) {
        return Response.json(
          { error: parsed.error.issues[0]?.message ?? "Invalid opportunity." },
          { status: 400 }
        );
      }
      const d = parsed.data;
      const oppId = d.id || `opp-${crypto.randomUUID().slice(0, 10)}`;
      const dedupKey = computeDedupKey(d.sourceUrl, d.title, d.organizer);

      await db.batch([
        db
          .insert(opportunities)
          .values({
            id: oppId,
            slug: `${slugify(d.title)}-${oppId.slice(-4)}`,
            title: d.title,
            organizer: d.organizer,
            sourceId: null,
            sourceName: d.sourceName,
            sourceUrl: d.sourceUrl,
            applyUrl: d.applyUrl,
            category: d.category,
            domain: d.domain,
            description: d.description,
            requiredSkillsJson: JSON.stringify(d.requiredSkills),
            eligibilitySummary: d.eligibilitySummary,
            eligibilityConfirmed: d.eligibilityConfirmed,
            eligibleYearsJson: JSON.stringify(d.eligibleYears),
            eligibleDepartmentsJson: JSON.stringify(d.eligibleDepartments),
            experienceLevel: d.experienceLevel,
            registrationDeadlineAt: d.registrationDeadlineAt,
            eventStartAt: d.eventStartAt,
            eventEndAt: d.eventEndAt,
            timezone: d.timezone,
            mode: d.mode,
            venue: d.venue,
            location: d.location,
            participationFormat: d.participationFormat,
            minTeamSize: d.minTeamSize,
            maxTeamSize: d.maxTeamSize,
            isFree: d.isFree,
            feeAmount: d.feeAmount,
            rewardSummary: d.rewardSummary,
            checklistJson: JSON.stringify(d.checklist),
            requiredDocsJson: JSON.stringify(d.requiredDocs),
            contactInfo: d.contactInfo,
            verificationStatus: d.verificationStatus,
            isCitHosted: d.isCitHosted,
            isDemo: d.isDemo,
            lastCheckedAt: now,
            dedupKey,
            createdAt: now,
            updatedAt: now,
          })
          .onConflictDoUpdate({
            target: opportunities.id,
            set: {
              title: d.title,
              organizer: d.organizer,
              sourceUrl: d.sourceUrl,
              applyUrl: d.applyUrl,
              category: d.category,
              domain: d.domain,
              description: d.description,
              requiredSkillsJson: JSON.stringify(d.requiredSkills),
              eligibilitySummary: d.eligibilitySummary,
              eligibilityConfirmed: d.eligibilityConfirmed,
              eligibleYearsJson: JSON.stringify(d.eligibleYears),
              eligibleDepartmentsJson: JSON.stringify(d.eligibleDepartments),
              registrationDeadlineAt: d.registrationDeadlineAt,
              mode: d.mode,
              venue: d.venue,
              location: d.location,
              rewardSummary: d.rewardSummary,
              verificationStatus: d.verificationStatus,
              isCitHosted: d.isCitHosted,
              isDemo: d.isDemo,
              lastCheckedAt: now,
              updatedAt: now,
            },
          }),
        db.insert(auditLogs).values({
          id: crypto.randomUUID(),
          actorUserId: user.id,
          action: "upsert_opportunity",
          targetType: "opportunity",
          targetId: oppId,
          summary: `Saved opportunity "${d.title}" (${d.verificationStatus})`,
          createdAt: now,
        }),
      ]);
      return Response.json({ ok: true, id: oppId });
    }

    if (action === "setOpportunityStatus") {
      const schema = z.object({
        id: z.string().trim().min(1),
        verificationStatus: z.enum(["verified", "pending", "stale", "archived"]),
      });
      const parsed = schema.safeParse(rawBody);
      if (!parsed.success) {
        return Response.json({ error: "Invalid status." }, { status: 400 });
      }
      await db.batch([
        db
          .update(opportunities)
          .set({
            verificationStatus: parsed.data.verificationStatus,
            lastCheckedAt: now,
            updatedAt: now,
          })
          .where(eq(opportunities.id, parsed.data.id)),
        ...(parsed.data.verificationStatus === "archived"
          ? [
              db
                .update(notifications)
                .set({ isObsolete: true })
                .where(eq(notifications.opportunityId, parsed.data.id)),
            ]
          : []),
        db.insert(auditLogs).values({
          id: crypto.randomUUID(),
          actorUserId: user.id,
          action: "moderate_opportunity",
          targetType: "opportunity",
          targetId: parsed.data.id,
          summary: `Marked opportunity as ${parsed.data.verificationStatus}`,
          createdAt: now,
        }),
      ]);
      return Response.json({ ok: true });
    }

    if (action === "mergeDuplicate") {
      const schema = z.object({
        duplicateId: z.string().trim().min(1),
        primaryId: z.string().trim().min(1),
      });
      const parsed = schema.safeParse(rawBody);
      if (
        !parsed.success ||
        parsed.data.duplicateId === parsed.data.primaryId
      ) {
        return Response.json(
          { error: "Select two distinct listings to merge." },
          { status: 400 }
        );
      }
      await db.batch([
        db
          .update(applications)
          .set({ opportunityId: parsed.data.primaryId, updatedAt: now })
          .where(eq(applications.opportunityId, parsed.data.duplicateId)),
        db
          .update(opportunities)
          .set({ verificationStatus: "archived", updatedAt: now })
          .where(eq(opportunities.id, parsed.data.duplicateId)),
        db.insert(auditLogs).values({
          id: crypto.randomUUID(),
          actorUserId: user.id,
          action: "merge_duplicate",
          targetType: "opportunity",
          targetId: parsed.data.primaryId,
          summary: `Merged duplicate ${parsed.data.duplicateId} into ${parsed.data.primaryId}`,
          createdAt: now,
        }),
      ]);
      return Response.json({ ok: true });
    }

    if (action === "resolveReport") {
      const schema = z.object({
        reportId: z.string().trim().min(1),
        status: z.enum(["resolved", "dismissed"]),
      });
      const parsed = schema.safeParse(rawBody);
      if (!parsed.success) {
        return Response.json({ error: "Invalid report action." }, { status: 400 });
      }
      await db
        .update(opportunityReports)
        .set({ status: parsed.data.status, resolvedByUserId: user.id })
        .where(eq(opportunityReports.id, parsed.data.reportId));
      return Response.json({ ok: true });
    }

    if (action === "upsertSource") {
      const schema = z.object({
        name: z.string().trim().min(2).max(100),
        adapterType: z.enum(["manual", "csv", "json_feed", "rss_feed"]),
        feedUrl: z.string().trim().max(400).default(""),
      });
      const parsed = schema.safeParse(rawBody);
      if (!parsed.success) {
        return Response.json({ error: "Invalid source." }, { status: 400 });
      }
      const id = `src-${crypto.randomUUID().slice(0, 8)}`;
      await db.insert(opportunitySources).values({
        id,
        name: parsed.data.name,
        adapterType: parsed.data.adapterType,
        feedUrl: parsed.data.feedUrl,
        isEnabled: true,
        lastSyncAt: null,
        lastSyncStatus: "idle",
        lastSyncMessage: "Source configured.",
        itemsImported: 0,
        createdAt: now,
      });
      return Response.json({ ok: true, id }, { status: 201 });
    }

    if (action === "importBatch") {
      const schema = z.object({
        sourceId: z.string().trim().min(1),
        payloadText: z.string().trim().min(5),
        format: z.enum(["json", "csv"]),
      });
      const parsed = schema.safeParse(rawBody);
      if (!parsed.success) {
        return Response.json(
          { error: "Provide valid JSON or CSV import content." },
          { status: 400 }
        );
      }

      const srcRows = await db
        .select()
        .from(opportunitySources)
        .where(eq(opportunitySources.id, parsed.data.sourceId))
        .limit(1);
      const src = srcRows[0];
      if (!src) {
        return Response.json({ error: "Source not found." }, { status: 404 });
      }

      let records: RawOpportunityRecord[] = [];
      try {
        if (parsed.data.format === "json") {
          const parsedJson = JSON.parse(parsed.data.payloadText);
          records = Array.isArray(parsedJson) ? parsedJson : [parsedJson];
        } else {
          // CSV header: title,organizer,sourceUrl,category,domain,registrationDeadlineAt,mode,location,description
          const lines = parsed.data.payloadText
            .split(/\r?\n/)
            .map((l) => l.trim())
            .filter(Boolean);
          const dataLines = lines[0]?.toLowerCase().startsWith("title,")
            ? lines.slice(1)
            : lines;
          records = dataLines.map((line) => {
            const cols = line.split(",").map((c) => c.trim());
            return {
              title: cols[0] ?? "",
              organizer: cols[1] ?? "",
              sourceUrl: cols[2] ?? "",
              category: cols[3] ?? "Coding Contest",
              domain: cols[4] ?? "Software Engineering",
              registrationDeadlineAt: cols[5] ?? "",
              mode: cols[6] ?? "Online",
              location: cols[7] ?? "Online",
              description: cols[8] ?? cols[0] ?? "",
              isDemo: true,
            };
          });
        }
      } catch (e) {
        const msg = e instanceof Error ? e.message : "Parse error";
        await db.insert(importLogs).values({
          id: crypto.randomUUID(),
          sourceId: src.id,
          status: "error",
          fetchedCount: 0,
          importedCount: 0,
          duplicateCount: 0,
          errorMessage: msg,
          createdAt: now,
        });
        return Response.json({ error: `Import parse failed: ${msg}` }, { status: 400 });
      }

      const summary = await importOpportunitiesBatch({
        sourceId: src.id,
        sourceName: src.name,
        items: records,
        actorUserId: user.id,
      });
      return Response.json({ ok: true, ...summary });
    }

    if (action === "closeExpired") {
      const closedCount = await closeExpiredOpportunities();
      const sweep = await runDeadlineReminderSweep();
      return Response.json({ ok: true, closedCount, ...sweep });
    }

    if (action === "updateUserRole") {
      const schema = z.object({
        userId: z.string().trim().min(1),
        role: z.enum(["student", "faculty", "judge", "admin"]),
      });
      const parsed = schema.safeParse(rawBody);
      if (!parsed.success) {
        return Response.json({ error: "Invalid role." }, { status: 400 });
      }
      await db.batch([
        db
          .update(users)
          .set({ role: parsed.data.role })
          .where(eq(users.id, parsed.data.userId)),
        db.insert(auditLogs).values({
          id: crypto.randomUUID(),
          actorUserId: user.id,
          action: "update_user_role",
          targetType: "user",
          targetId: parsed.data.userId,
          summary: `Changed role to ${parsed.data.role}`,
          createdAt: now,
        }),
      ]);
      return Response.json({ ok: true });
    }

    if (action === "assignFacultyDept") {
      const schema = z.object({
        facultyUserId: z.string().trim().min(1),
        department: z.string().trim().min(2).max(100),
        academicYear: z.string().trim().default("ALL"),
      });
      const parsed = schema.safeParse(rawBody);
      if (!parsed.success) {
        return Response.json({ error: "Invalid assignment." }, { status: 400 });
      }
      await db
        .insert(facultyAssignments)
        .values({
          id: crypto.randomUUID(),
          facultyUserId: parsed.data.facultyUserId,
          department: parsed.data.department,
          academicYear: parsed.data.academicYear,
          assignedByUserId: user.id,
          createdAt: now,
        })
        .onConflictDoNothing();
      return Response.json({ ok: true });
    }

    return Response.json({ error: "Unsupported admin action." }, { status: 400 });
  } catch (err) {
    console.error("Admin API error:", err);
    return Response.json(
      { error: "Unable to save organizer changes." },
      { status: 500 }
    );
  }
}
