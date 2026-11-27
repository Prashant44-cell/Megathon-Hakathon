import { cookies } from "next/headers";
import { eq, and, gt } from "drizzle-orm";
import { getDb } from "@/db";
import { sessions, users } from "@/db/schema";
import { ensureDatabaseReady } from "./bootstrap";

export const SESSION_COOKIE_NAME = "megathon_session";
const DEV_FALLBACK_SECRET =
  "megathon-cit-local-dev-secret-change-via-AUTH_SECRET-in-production";

export type UserRole = "student" | "faculty" | "judge" | "admin";

export interface AuthUser {
  id: string;
  email: string;
  role: UserRole;
  fullName: string;
  college: string;
  department: string;
  yearOfStudy: string;
  phone: string;
  registrationCode: string;
  acceptedRulesAt: string;
  createdAt: string;
}

function readEnvValue(key: string): string | undefined {
  const fromProcess =
    typeof process !== "undefined" ? process.env?.[key] : undefined;
  if (typeof fromProcess === "string" && fromProcess.length > 0) {
    return fromProcess;
  }
  return undefined;
}

export function getAuthSecret(): string {
  return readEnvValue("AUTH_SECRET") ?? DEV_FALLBACK_SECRET;
}

export function isUsingDefaultAuthSecret(): boolean {
  return !readEnvValue("AUTH_SECRET");
}

export function getExternalEmailConfig(): {
  configured: boolean;
  provider: "resend" | null;
  fromAddress: string | null;
} {
  const resendKey = readEnvValue("RESEND_API_KEY");
  const fromAddress =
    readEnvValue("EMAIL_FROM") ?? "Megathon @ CIT <onboarding@resend.dev>";
  if (resendKey) {
    return { configured: true, provider: "resend", fromAddress };
  }
  return { configured: false, provider: null, fromAddress: null };
}

export async function sendEmailIfConfigured(params: {
  to: string;
  subject: string;
  text: string;
}): Promise<"sent" | "not_configured" | "failed"> {
  const resendKey = readEnvValue("RESEND_API_KEY");
  const cfg = getExternalEmailConfig();
  if (!cfg.configured || !resendKey) return "not_configured";
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: cfg.fromAddress,
        to: [params.to],
        subject: params.subject,
        text: params.text,
      }),
    });
    return res.ok ? "sent" : "failed";
  } catch {
    return "failed";
  }
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function hexToBytes(hex: string): Uint8Array {
  const arr = new Uint8Array(hex.length / 2);
  for (let i = 0; i < arr.length; i++) {
    arr[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return arr;
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export function generateSaltHex(): string {
  const buf = new Uint8Array(16);
  crypto.getRandomValues(buf);
  return bytesToHex(buf);
}

export function generateRandomToken(byteLength = 32): string {
  const buf = new Uint8Array(byteLength);
  crypto.getRandomValues(buf);
  return bytesToHex(buf);
}

export async function sha256Hex(value: string): Promise<string> {
  const encoded = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", encoded);
  return bytesToHex(new Uint8Array(digest));
}

export async function hashPassword(
  password: string,
  saltHex: string
): Promise<string> {
  const encoder = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const saltBytes = hexToBytes(saltHex);
  const derived = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: saltBytes.buffer as ArrayBuffer,
      iterations: 100_000,
      hash: "SHA-256",
    },
    keyMaterial,
    256
  );
  return bytesToHex(new Uint8Array(derived));
}

export async function verifyPassword(
  password: string,
  saltHex: string,
  expectedHash: string
): Promise<boolean> {
  const actual = await hashPassword(password, saltHex);
  return timingSafeEqual(actual, expectedHash);
}

async function signValue(value: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(getAuthSecret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(value));
  return bytesToHex(new Uint8Array(sig));
}

export async function createSessionCookieValue(rawToken: string): Promise<string> {
  const signature = await signValue(rawToken);
  return `${rawToken}.${signature}`;
}

export async function verifySessionCookieValue(
  cookieValue: string
): Promise<string | null> {
  const parts = cookieValue.split(".");
  if (parts.length !== 2) return null;
  const [rawToken, providedSig] = parts;
  if (!rawToken || !providedSig) return null;
  const expectedSig = await signValue(rawToken);
  if (!timingSafeEqual(providedSig, expectedSig)) return null;
  return rawToken;
}

export function buildSessionCookieHeader(
  signedValue: string,
  isHttps: boolean,
  maxAgeSeconds = 60 * 60 * 24 * 7
): string {
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(signedValue)}`,
    "Path=/",
    `Max-Age=${maxAgeSeconds}`,
    "HttpOnly",
    "SameSite=Lax",
  ];
  if (isHttps) parts.push("Secure");
  return parts.join("; ");
}

export function buildClearSessionCookieHeader(isHttps: boolean): string {
  const parts = [
    `${SESSION_COOKIE_NAME}=`,
    "Path=/",
    "Max-Age=0",
    "HttpOnly",
    "SameSite=Lax",
  ];
  if (isHttps) parts.push("Secure");
  return parts.join("; ");
}

export async function createSessionForUser(userId: string): Promise<string> {
  const db = getDb();
  const rawToken = generateRandomToken(32);
  const tokenHash = await sha256Hex(rawToken);
  const now = new Date();
  const expires = new Date(now.getTime() + 1000 * 60 * 60 * 24 * 7);

  await db.insert(sessions).values({
    id: crypto.randomUUID(),
    userId,
    tokenHash,
    expiresAt: expires.toISOString(),
    createdAt: now.toISOString(),
  });

  return createSessionCookieValue(rawToken);
}

export async function getCurrentUserFromRequest(
  req?: Request
): Promise<AuthUser | null> {
  await ensureDatabaseReady();

  let rawCookieValue: string | undefined;
  if (req) {
    const cookieHeader = req.headers.get("cookie") ?? "";
    for (const part of cookieHeader.split(";")) {
      const idx = part.indexOf("=");
      if (idx === -1) continue;
      const name = part.slice(0, idx).trim();
      if (name === SESSION_COOKIE_NAME) {
        rawCookieValue = decodeURIComponent(part.slice(idx + 1).trim());
        break;
      }
    }
  } else {
    const cookieStore = await cookies();
    const found = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    rawCookieValue = found ? decodeURIComponent(found) : undefined;
  }

  if (!rawCookieValue) return null;
  const rawToken = await verifySessionCookieValue(rawCookieValue);
  if (!rawToken) return null;

  const tokenHash = await sha256Hex(rawToken);
  const db = getDb();
  const nowIso = new Date().toISOString();

  const rows = await db
    .select({
      user: users,
    })
    .from(sessions)
    .innerJoin(users, eq(sessions.userId, users.id))
    .where(and(eq(sessions.tokenHash, tokenHash), gt(sessions.expiresAt, nowIso)))
    .limit(1);

  const row = rows[0]?.user;
  if (!row) return null;

  return {
    id: row.id,
    email: row.email,
    role: row.role as UserRole,
    fullName: row.fullName,
    college: row.college,
    department: row.department,
    yearOfStudy: row.yearOfStudy,
    phone: row.phone,
    registrationCode: row.registrationCode,
    acceptedRulesAt: row.acceptedRulesAt,
    createdAt: row.createdAt,
  };
}

export function assertSameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  try {
    return origin === new URL(req.url).origin;
  } catch {
    return false;
  }
}

export function generateRegistrationCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  let suffix = "";
  for (const b of bytes) {
    suffix += chars[b % chars.length];
  }
  return `CIT-MEG-${suffix}`;
}

export function generateInviteCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  let code = "";
  for (const b of bytes) {
    code += chars[b % chars.length];
  }
  return code;
}
