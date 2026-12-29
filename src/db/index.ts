import { createClient, type Client } from "@libsql/client";
import { drizzle, type LibSQLDatabase } from "drizzle-orm/libsql";
import * as schema from "./schema";

let clientInstance: Client | null = null;
let dbInstance: LibSQLDatabase<typeof schema> | null = null;
let schemaReadyPromise: Promise<void> | null = null;

function getClient(): Client {
  if (!clientInstance) {
    const url = process.env.TURSO_DATABASE_URL || "file:local.db";
    const authToken = process.env.TURSO_AUTH_TOKEN || undefined;
    clientInstance = createClient({ url, authToken });
  }
  return clientInstance;
}

export function getDb(): LibSQLDatabase<typeof schema> {
  if (!dbInstance) {
    dbInstance = drizzle(getClient(), { schema });
  }
  return dbInstance;
}

export async function ensureSchema(): Promise<void> {
  if (!schemaReadyPromise) {
    schemaReadyPromise = (async () => {
      const client = getClient();
      await client.executeMultiple(`
        CREATE TABLE IF NOT EXISTS books (
          id TEXT PRIMARY KEY NOT NULL,
          external_id TEXT,
          source TEXT NOT NULL DEFAULT 'manual',
          title TEXT NOT NULL,
          authors TEXT NOT NULL DEFAULT 'Unknown Author',
          description TEXT,
          cover_url TEXT,
          page_count INTEGER,
          isbn TEXT,
          published_year TEXT,
          publisher TEXT,
          status TEXT NOT NULL DEFAULT 'want_to_read',
          rating INTEGER,
          overall_review_html TEXT,
          started_at TEXT,
          finished_at TEXT,
          created_at INTEGER NOT NULL,
          updated_at INTEGER NOT NULL
        );

        CREATE TABLE IF NOT EXISTS lists (
          id TEXT PRIMARY KEY NOT NULL,
          name TEXT NOT NULL,
          description TEXT,
          color TEXT NOT NULL DEFAULT '#B45335',
          created_at INTEGER NOT NULL
        );

        CREATE TABLE IF NOT EXISTS list_books (
          id TEXT PRIMARY KEY NOT NULL,
          list_id TEXT NOT NULL REFERENCES lists(id) ON DELETE CASCADE,
          book_id TEXT NOT NULL REFERENCES books(id) ON DELETE CASCADE,
          added_at INTEGER NOT NULL
        );

        CREATE TABLE IF NOT EXISTS bookmarks (
          id TEXT PRIMARY KEY NOT NULL,
          book_id TEXT NOT NULL REFERENCES books(id) ON DELETE CASCADE,
          chapter_label TEXT NOT NULL,
          page_number INTEGER,
          quote TEXT,
          note_html TEXT NOT NULL,
          created_at INTEGER NOT NULL,
          updated_at INTEGER NOT NULL
        );

        CREATE TABLE IF NOT EXISTS reading_sessions (
          id TEXT PRIMARY KEY NOT NULL,
          book_id TEXT NOT NULL REFERENCES books(id) ON DELETE CASCADE,
          duration_minutes INTEGER NOT NULL,
          pages_read INTEGER,
          session_date TEXT NOT NULL,
          note TEXT,
          created_at INTEGER NOT NULL
        );
      `);
    })();
  }
  return schemaReadyPromise;
}
