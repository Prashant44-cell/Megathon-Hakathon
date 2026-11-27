import { createClient, type Client } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema";

let cachedClient: Client | null = null;

export function getLibsqlClient(): Client {
  if (!cachedClient) {
    const envUrl = process.env.TURSO_DATABASE_URL?.trim();
    const authToken = process.env.TURSO_AUTH_TOKEN?.trim() || undefined;
    const isVercel = Boolean(process.env.VERCEL);

    const url =
      envUrl && envUrl.length > 0
        ? envUrl
        : isVercel
          ? "file:/tmp/megathon-local.db"
          : "file:./local.db";

    if (!envUrl && isVercel) {
      console.warn(
        "TURSO_DATABASE_URL is not set on Vercel; using ephemeral /tmp/megathon-local.db. Configure TURSO_DATABASE_URL and TURSO_AUTH_TOKEN in Vercel Environment Variables for persistent data."
      );
    }

    cachedClient = createClient({ url, authToken });
  }
  return cachedClient;
}

export function getDb() {
  return drizzle(getLibsqlClient(), { schema });
}
