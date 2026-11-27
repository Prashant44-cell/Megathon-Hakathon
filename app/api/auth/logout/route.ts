import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { sessions } from "@/db/schema";
import {
  assertSameOrigin,
  buildClearSessionCookieHeader,
  SESSION_COOKIE_NAME,
  sha256Hex,
  verifySessionCookieValue,
} from "@/lib/auth";
import { ensureDatabaseReady } from "@/lib/bootstrap";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    if (!assertSameOrigin(req)) {
      return Response.json(
        { error: "Invalid request origin." },
        { status: 403 }
      );
    }

    await ensureDatabaseReady();

    const cookieHeader = req.headers.get("cookie") ?? "";
    let rawCookie: string | undefined;
    for (const part of cookieHeader.split(";")) {
      const idx = part.indexOf("=");
      if (idx === -1) continue;
      if (part.slice(0, idx).trim() === SESSION_COOKIE_NAME) {
        rawCookie = decodeURIComponent(part.slice(idx + 1).trim());
        break;
      }
    }

    if (rawCookie) {
      const rawToken = await verifySessionCookieValue(rawCookie);
      if (rawToken) {
        const tokenHash = await sha256Hex(rawToken);
        await getDb()
          .delete(sessions)
          .where(eq(sessions.tokenHash, tokenHash));
      }
    }

    const isHttps = new URL(req.url).protocol === "https:";
    return Response.json(
      { ok: true },
      {
        status: 200,
        headers: {
          "Set-Cookie": buildClearSessionCookieHeader(isHttps),
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (err) {
    console.error("Logout error:", err);
    return Response.json({ error: "Failed to log out." }, { status: 500 });
  }
}
