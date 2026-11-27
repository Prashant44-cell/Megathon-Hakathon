import { createClient, type Client } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema";

let cachedClient: Client | null = null;

export function getLibsqlClient(): Client {
  if (!cachedClient) {
    const url = process.env.TURSO_DATABASE_URL || "file:./local.db";
    const authToken = process.env.TURSO_AUTH_TOKEN || undefined;
    cachedClient = createClient({ url, authToken });
  }
  return cachedClient;
}

export function getDb() {
  return drizzle(getLibsqlClient(), { schema });
}
