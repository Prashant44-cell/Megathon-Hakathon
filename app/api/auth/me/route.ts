import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import { assertSameOrigin, getCurrentUserFromRequest } from "@/lib/auth";

export const dynamic = "force-dynamic";

const profileUpdateSchema = z.object({
  fullName: z.string().trim().min(2).max(80),
  college: z.string().trim().min(2).max(140),
  department: z.string().trim().min(2).max(100),
  yearOfStudy: z.enum([
    "1st Year",
    "2nd Year",
    "3rd Year",
    "4th Year",
    "Postgraduate",
    "Other",
  ]),
  phone: z
    .string()
    .trim()
    .max(20)
    .refine((v) => v === "" || /^[+\d][\d\s-]{7,18}$/.test(v), "Invalid phone number."),
});

export async function GET(req: Request) {
  const user = await getCurrentUserFromRequest(req);
  return Response.json(
    { user },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}

export async function PATCH(req: Request) {
  try {
    if (!assertSameOrigin(req)) {
      return Response.json({ error: "Invalid request origin." }, { status: 403 });
    }
    const user = await getCurrentUserFromRequest(req);
    if (!user) {
      return Response.json({ error: "Authentication required." }, { status: 401 });
    }

    let rawBody: unknown;
    try {
      rawBody = await req.json();
    } catch {
      return Response.json({ error: "Invalid JSON payload." }, { status: 400 });
    }

    const parsed = profileUpdateSchema.safeParse(rawBody);
    if (!parsed.success) {
      return Response.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid profile fields." },
        { status: 400 }
      );
    }

    const db = getDb();
    await db
      .update(users)
      .set({
        fullName: parsed.data.fullName,
        college: parsed.data.college,
        department: parsed.data.department,
        yearOfStudy: parsed.data.yearOfStudy,
        phone: parsed.data.phone,
      })
      .where(eq(users.id, user.id));

    return Response.json({
      ok: true,
      user: { ...user, ...parsed.data },
    });
  } catch (err) {
    console.error("Profile update error:", err);
    return Response.json(
      { error: "Unable to update profile." },
      { status: 500 }
    );
  }
}
