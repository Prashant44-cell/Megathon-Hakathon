import { eq, lt } from "drizzle-orm";
import { getDb } from "@/db";
import {
  auditLogs,
  importLogs,
  notifications,
  opportunities,
  opportunitySources,
} from "@/db/schema";

export interface RawOpportunityRecord {
  title: string;
  organizer: string;
  sourceUrl: string;
  applyUrl?: string;
  category: string;
  domain: string;
  description: string;
  requiredSkills?: string[];
  eligibilitySummary?: string;
  eligibilityConfirmed?: boolean;
  eligibleYears?: string[];
  eligibleDepartments?: string[];
  experienceLevel?: string;
  registrationDeadlineAt: string;
  eventStartAt?: string;
  eventEndAt?: string;
  timezone?: string;
  mode?: string;
  venue?: string;
  location?: string;
  participationFormat?: string;
  minTeamSize?: number;
  maxTeamSize?: number;
  isFree?: boolean;
  feeAmount?: string;
  rewardSummary?: string;
  checklist?: string[];
  requiredDocs?: string[];
  contactInfo?: string;
  isCitHosted?: boolean;
  isDemo?: boolean;
}

export function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 64) || "opportunity"
  );
}

export function computeDedupKey(
  sourceUrl: string,
  title: string,
  organizer: string
): string {
  const cleanUrl = sourceUrl.trim().toLowerCase().replace(/\/+$/, "");
  if (cleanUrl.startsWith("http")) {
    return `url:${cleanUrl}`;
  }
  return `meta:${slugify(title)}:${slugify(organizer)}`;
}

const ALLOWED_CATEGORIES = new Set([
  "Coding Contest",
  "Hackathon",
  "Research Challenge",
  "Internship",
]);

export function normalizeCategory(raw: string): string {
  if (ALLOWED_CATEGORIES.has(raw)) return raw;
  const lower = raw.toLowerCase();
  if (lower.includes("hack")) return "Hackathon";
  if (lower.includes("research") || lower.includes("paper"))
    return "Research Challenge";
  if (lower.includes("intern")) return "Internship";
  return "Coding Contest";
}

export async function importOpportunitiesBatch(params: {
  sourceId: string;
  sourceName: string;
  items: RawOpportunityRecord[];
  actorUserId: string;
}): Promise<{
  fetchedCount: number;
  importedCount: number;
  duplicateCount: number;
}> {
  const db = getDb();
  const now = new Date().toISOString();
  let importedCount = 0;
  let duplicateCount = 0;

  for (const item of params.items) {
    const title = item.title?.trim();
    const organizer = item.organizer?.trim();
    const sourceUrl = item.sourceUrl?.trim();
    if (!title || !organizer || !sourceUrl) continue;

    const dedupKey = computeDedupKey(sourceUrl, title, organizer);
    const existing = await db
      .select({ id: opportunities.id })
      .from(opportunities)
      .where(eq(opportunities.dedupKey, dedupKey))
      .limit(1);

    if (existing[0]) {
      duplicateCount++;
      await db
        .update(opportunities)
        .set({ lastCheckedAt: now, updatedAt: now })
        .where(eq(opportunities.id, existing[0].id));
      continue;
    }

    const id = `opp-${crypto.randomUUID().slice(0, 10)}`;
    const slug = `${slugify(title)}-${id.slice(-4)}`;

    await db.insert(opportunities).values({
      id,
      slug,
      title,
      organizer,
      sourceId: params.sourceId,
      sourceName: params.sourceName,
      sourceUrl,
      applyUrl: item.applyUrl?.trim() || sourceUrl,
      category: normalizeCategory(item.category),
      domain: item.domain?.trim() || "Software Engineering",
      description: item.description?.trim() || title,
      requiredSkillsJson: JSON.stringify(item.requiredSkills ?? []),
      eligibilitySummary:
        item.eligibilitySummary?.trim() ||
        "Eligibility details not specified — verify on official website.",
      eligibilityConfirmed: Boolean(item.eligibilityConfirmed),
      eligibleYearsJson: JSON.stringify(item.eligibleYears ?? []),
      eligibleDepartmentsJson: JSON.stringify(item.eligibleDepartments ?? []),
      experienceLevel: item.experienceLevel?.trim() || "All Levels",
      registrationDeadlineAt:
        item.registrationDeadlineAt ||
        new Date(Date.now() + 14 * 86400_000).toISOString(),
      eventStartAt: item.eventStartAt || "",
      eventEndAt: item.eventEndAt || "",
      timezone: item.timezone || "Asia/Kolkata (IST)",
      mode: ["Online", "Offline", "Hybrid"].includes(item.mode ?? "")
        ? (item.mode as string)
        : "Online",
      venue: item.venue ?? "",
      location: item.location || "Online",
      participationFormat: ["Individual", "Team", "Both"].includes(
        item.participationFormat ?? ""
      )
        ? (item.participationFormat as string)
        : "Individual",
      minTeamSize: item.minTeamSize ?? 1,
      maxTeamSize: item.maxTeamSize ?? 1,
      isFree: item.isFree ?? true,
      feeAmount: item.feeAmount ?? "Free",
      rewardSummary: item.rewardSummary ?? "Certificates & recognition",
      checklistJson: JSON.stringify(
        item.checklist ?? [
          "Review eligibility and prerequisites on the official portal",
          "Prepare resume / student ID / portfolio links",
          "Submit application before the deadline",
        ]
      ),
      requiredDocsJson: JSON.stringify(
        item.requiredDocs ?? ["College ID / Student Verification"]
      ),
      contactInfo: item.contactInfo ?? "",
      verificationStatus: "verified",
      isCitHosted: Boolean(item.isCitHosted),
      isDemo: item.isDemo ?? true,
      lastCheckedAt: now,
      dedupKey,
      createdAt: now,
      updatedAt: now,
    });
    importedCount++;
  }

  await db.batch([
    db.insert(importLogs).values({
      id: crypto.randomUUID(),
      sourceId: params.sourceId,
      status: "success",
      fetchedCount: params.items.length,
      importedCount,
      duplicateCount,
      errorMessage: "",
      createdAt: now,
    }),
    db
      .update(opportunitySources)
      .set({
        lastSyncAt: now,
        lastSyncStatus: "success",
        lastSyncMessage: `Imported ${importedCount} new, ${duplicateCount} duplicate(s) skipped.`,
        itemsImported: importedCount,
      })
      .where(eq(opportunitySources.id, params.sourceId)),
    db.insert(auditLogs).values({
      id: crypto.randomUUID(),
      actorUserId: params.actorUserId,
      action: "source_import",
      targetType: "opportunity_source",
      targetId: params.sourceId,
      summary: `Imported ${importedCount} opportunities (${duplicateCount} duplicates skipped).`,
      createdAt: now,
    }),
  ]);

  return { fetchedCount: params.items.length, importedCount, duplicateCount };
}

export async function closeExpiredOpportunities(): Promise<number> {
  const db = getDb();
  const now = new Date().toISOString();
  const expired = await db
    .select({ id: opportunities.id })
    .from(opportunities)
    .where(lt(opportunities.registrationDeadlineAt, now));

  for (const row of expired) {
    await db.batch([
      db
        .update(opportunities)
        .set({ verificationStatus: "archived", updatedAt: now })
        .where(eq(opportunities.id, row.id)),
      db
        .update(notifications)
        .set({ isObsolete: true })
        .where(eq(notifications.opportunityId, row.id)),
    ]);
  }
  return expired.length;
}
