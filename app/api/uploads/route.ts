import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import {
  teamMembers,
  uploadedFileChunks,
  uploadedFiles,
} from "@/db/schema";
import { assertSameOrigin, getCurrentUserFromRequest } from "@/lib/auth";

export const dynamic = "force-dynamic";

const MAX_FILE_BYTES = 4 * 1024 * 1024; // 4 MB cap
const CHUNK_BYTE_SIZE = 150_000;

const ALLOWED_EXTENSIONS = new Set(["pdf", "ppt", "pptx"]);

function sanitizeFilename(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 120) || "deck.pdf";
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  const sliceSize = 0x8000;
  for (let i = 0; i < bytes.length; i += sliceSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + sliceSize));
  }
  return btoa(binary);
}

function hasValidSignature(ext: string, bytes: Uint8Array): boolean {
  if (bytes.length < 4) return false;
  if (ext === "pdf") {
    return (
      bytes[0] === 0x25 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x44 &&
      bytes[3] === 0x46
    ); // %PDF
  }
  if (ext === "pptx") {
    return (
      bytes[0] === 0x50 &&
      bytes[1] === 0x4b &&
      bytes[2] === 0x03 &&
      bytes[3] === 0x04
    ); // PK\x03\x04 ZIP container
  }
  if (ext === "ppt") {
    return (
      bytes[0] === 0xd0 &&
      bytes[1] === 0xcf &&
      bytes[2] === 0x11 &&
      bytes[3] === 0xe0
    ); // OLE2 compound doc
  }
  return false;
}

export async function POST(req: Request) {
  try {
    if (!assertSameOrigin(req)) {
      return Response.json({ error: "Invalid request origin." }, { status: 403 });
    }

    const user = await getCurrentUserFromRequest(req);
    if (!user) {
      return Response.json(
        { error: "Authentication required for presentation uploads." },
        { status: 401 }
      );
    }

    const formData = await req.formData();
    const scope = String(formData.get("scope") ?? "team");
    const db = getDb();

    let ownerKey = `user:${user.id}`;
    if (scope !== "personal") {
      const member = await db
        .select()
        .from(teamMembers)
        .where(eq(teamMembers.userId, user.id))
        .limit(1);

      if (!member[0]) {
        return Response.json(
          { error: "You must belong to a team before uploading a team presentation." },
          { status: 400 }
        );
      }
      ownerKey = member[0].teamId;
    }

    const entry = formData.get("file");
    if (!(entry instanceof File)) {
      return Response.json(
        { error: "Please attach a presentation file (.pdf, .ppt, or .pptx)." },
        { status: 400 }
      );
    }

    const safeName = sanitizeFilename(entry.name);
    const ext = safeName.split(".").pop()?.toLowerCase() ?? "";
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      return Response.json(
        { error: "Unsupported file format. Upload PDF, PPT, or PPTX only." },
        { status: 400 }
      );
    }

    if (entry.size <= 0 || entry.size > MAX_FILE_BYTES) {
      return Response.json(
        { error: "File size must be between 1 byte and 4 MB." },
        { status: 400 }
      );
    }

    const buffer = await entry.arrayBuffer();
    const bytes = new Uint8Array(buffer);

    if (!hasValidSignature(ext, bytes)) {
      return Response.json(
        {
          error:
            "File contents do not match a valid PDF, PPT, or PPTX document signature.",
        },
        { status: 400 }
      );
    }

    const canonicalMime =
      ext === "pdf"
        ? "application/pdf"
        : ext === "pptx"
          ? "application/vnd.openxmlformats-officedocument.presentationml.presentation"
          : "application/vnd.ms-powerpoint";

    const fileId = crypto.randomUUID();
    const now = new Date().toISOString();
    const chunks: { index: number; base64: string }[] = [];

    for (let offset = 0, index = 0; offset < bytes.length; offset += CHUNK_BYTE_SIZE, index++) {
      const slice = bytes.subarray(offset, offset + CHUNK_BYTE_SIZE);
      chunks.push({ index, base64: bytesToBase64(slice) });
    }

    await db.insert(uploadedFiles).values({
      id: fileId,
      teamId: ownerKey,
      uploadedByUserId: user.id,
      filename: safeName,
      mimeType: canonicalMime,
      byteSize: bytes.length,
      chunkCount: chunks.length,
      createdAt: now,
    });

    for (const chunk of chunks) {
      await db.insert(uploadedFileChunks).values({
        id: crypto.randomUUID(),
        fileId,
        chunkIndex: chunk.index,
        dataBase64: chunk.base64,
      });
    }

    return Response.json(
      {
        ok: true,
        file: {
          id: fileId,
          filename: safeName,
          mimeType: canonicalMime,
          byteSize: bytes.length,
          createdAt: now,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Upload error:", err);
    return Response.json(
      { error: "Presentation upload failed. Please retry." },
      { status: 500 }
    );
  }
}
