import { z } from "zod";
import { getDb } from "@/db";
import {
  dismissedRecommendations,
  opportunityReports,
} from "@/db/schema";
import { assertSameOrigin, getCurrentUserFromRequest } from "@/lib/auth";
import { getEnrichedOpportunities } from "@/lib/server-data";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const user = await getCurrentUserFromRequest(req);
  const url = new URL(req.url);
  const q = (url.searchParams.get("q") ?? "").trim().toLowerCase();
  const category = url.searchParams.get("category") ?? "All";
  const domain = url.searchParams.get("domain") ?? "All";
  const mode = url.searchParams.get("mode") ?? "All";
  const cost = url.searchParams.get("cost") ?? "All";
  const format = url.searchParams.get("format") ?? "All";
  const sort = url.searchParams.get("sort") ?? "deadline";
  const page = Math.max(1, Number(url.searchParams.get("page") ?? 1));
  const pageSize = Math.min(
    50,
    Math.max(1, Number(url.searchParams.get("pageSize") ?? 12))
  );

  const all = await getEnrichedOpportunities(user, false);
  const filtered = all.filter((o) => {
    if (category !== "All" && o.category !== category) return false;
    if (domain !== "All" && o.domain !== domain) return false;
    if (mode !== "All" && o.mode !== mode) return false;
    if (cost === "Free" && !o.isFree) return false;
    if (cost === "Paid" && o.isFree) return false;
    if (format !== "All" && o.participationFormat !== format) return false;
    if (
      q &&
      ![
        o.title,
        o.organizer,
        o.category,
        o.domain,
        o.description,
        o.location,
        o.requiredSkills.join(" "),
      ]
        .join(" ")
        .toLowerCase()
        .includes(q)
    ) {
      return false;
    }
    return true;
  });

  filtered.sort((a, b) => {
    if (sort === "relevance") {
      return (b.match?.score ?? 0) - (a.match?.score ?? 0);
    }
    if (sort === "recent") {
      return b.createdAt.localeCompare(a.createdAt);
    }
    return a.registrationDeadlineAt.localeCompare(b.registrationDeadlineAt);
  });

  const total = filtered.length;
  const start = (page - 1) * pageSize;
  const items = filtered.slice(start, start + pageSize);

  return Response.json(
    { items, total, page, pageSize },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(req: Request) {
  try {
    if (!assertSameOrigin(req)) {
      return Response.json({ error: "Invalid request origin." }, { status: 403 });
    }
    const user = await getCurrentUserFromRequest(req);
    if (!user) {
      return Response.json(
        { error: "Please sign in to continue." },
        { status: 401 }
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

    if (action === "dismiss") {
      const oppId = String(
        (rawBody as { opportunityId?: string }).opportunityId ?? ""
      );
      if (!oppId) {
        return Response.json(
          { error: "Opportunity ID required." },
          { status: 400 }
        );
      }
      await db
        .insert(dismissedRecommendations)
        .values({
          id: crypto.randomUUID(),
          userId: user.id,
          opportunityId: oppId,
          createdAt: new Date().toISOString(),
        })
        .onConflictDoNothing();
      return Response.json({ ok: true });
    }

    if (action === "report") {
      const schema = z.object({
        opportunityId: z.string().trim().min(1),
        reason: z.string().trim().min(3).max(120),
        details: z.string().trim().max(1000).optional().default(""),
      });
      const parsed = schema.safeParse(rawBody);
      if (!parsed.success) {
        return Response.json(
          { error: parsed.error.issues[0]?.message ?? "Invalid report." },
          { status: 400 }
        );
      }
      await db.insert(opportunityReports).values({
        id: crypto.randomUUID(),
        opportunityId: parsed.data.opportunityId,
        reportedByUserId: user.id,
        reason: parsed.data.reason,
        details: parsed.data.details,
        status: "open",
        resolvedByUserId: null,
        createdAt: new Date().toISOString(),
      });
      return Response.json({ ok: true }, { status: 201 });
    }

    return Response.json({ error: "Unsupported action." }, { status: 400 });
  } catch (err) {
    console.error("Opportunities POST error:", err);
    return Response.json(
      { error: "Unable to process request." },
      { status: 500 }
    );
  }
}
