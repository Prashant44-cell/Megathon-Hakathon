import { and, asc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import {
  judgeAssignments,
  submissions,
  teamMembers,
  uploadedFileChunks,
  uploadedFiles,
} from "@/db/schema";
import { getCurrentUserFromRequest } from "@/lib/auth";

export const dynamic = "force-dynamic";

function base64ToBytes(b64: string): Uint8Array {
  const binary = atob(b64);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

export async function GET(
  req: Request,
  context: { params: Promise<{ fileId: string }> }
) {
  try {
    const user = await getCurrentUserFromRequest(req);
    if (!user) {
      return Response.json(
        { error: "Authentication required to download presentation files." },
        { status: 401 }
      );
    }

    const { fileId } = await context.params;
    const db = getDb();

    const fileRows = await db
      .select()
      .from(uploadedFiles)
      .where(eq(uploadedFiles.id, fileId))
      .limit(1);

    const file = fileRows[0];
    if (!file) {
      return Response.json({ error: "File not found." }, { status: 404 });
    }

    let authorized =
      user.role === "admin" ||
      user.role === "faculty" ||
      file.uploadedByUserId === user.id ||
      file.teamId === `user:${user.id}`;

    if (!authorized) {
      const teamMembership = await db
        .select({ id: teamMembers.id })
        .from(teamMembers)
        .where(
          and(
            eq(teamMembers.teamId, file.teamId),
            eq(teamMembers.userId, user.id)
          )
        )
        .limit(1);
      if (teamMembership[0]) {
        authorized = true;
      }
    }

    if (!authorized && user.role === "judge") {
      const assignedRows = await db
        .select({ id: submissions.id })
        .from(judgeAssignments)
        .innerJoin(
          submissions,
          eq(judgeAssignments.submissionId, submissions.id)
        )
        .where(
          and(
            eq(judgeAssignments.judgeUserId, user.id),
            eq(submissions.presentationFileId, file.id)
          )
        )
        .limit(1);
      if (assignedRows[0]) {
        authorized = true;
      }
    }

    if (!authorized) {
      return Response.json(
        { error: "You are not authorized to access this presentation file." },
        { status: 403 }
      );
    }

    const chunkRows = await db
      .select()
      .from(uploadedFileChunks)
      .where(eq(uploadedFileChunks.fileId, file.id))
      .orderBy(asc(uploadedFileChunks.chunkIndex));

    const parts = chunkRows.map((c) => base64ToBytes(c.dataBase64));
    const totalBytes = parts.reduce((acc, p) => acc + p.length, 0);
    const merged = new Uint8Array(totalBytes);
    let offset = 0;
    for (const part of parts) {
      merged.set(part, offset);
      offset += part.length;
    }

    return new Response(merged, {
      status: 200,
      headers: {
        "Content-Type": file.mimeType,
        "Content-Disposition": `attachment; filename="${file.filename}"`,
        "Content-Length": String(merged.length),
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "private, no-store",
      },
    });
  } catch (err) {
    console.error("Download error:", err);
    return Response.json(
      { error: "Unable to download presentation file." },
      { status: 500 }
    );
  }
}
