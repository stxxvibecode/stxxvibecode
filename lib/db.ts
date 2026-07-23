import Database from "better-sqlite3";
import fs from "fs";
import path from "path";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "hunt.db");

function createDb(): Database.Database {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const db = new Database(DB_PATH);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  db.exec(`
    CREATE TABLE IF NOT EXISTS founders (
      id TEXT PRIMARY KEY,
      code TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      company TEXT NOT NULL,
      industry TEXT NOT NULL,
      stage TEXT NOT NULL,
      wish_i_knew TEXT NOT NULL DEFAULT '',
      avatar_emoji TEXT NOT NULL DEFAULT '🌱',
      avatar_color TEXT NOT NULL DEFAULT 'teal',
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS founder_challenges (
      founder_id TEXT NOT NULL REFERENCES founders(id) ON DELETE CASCADE,
      challenge_id TEXT NOT NULL,
      kind TEXT NOT NULL CHECK (kind IN ('navigated', 'facing')),
      PRIMARY KEY (founder_id, challenge_id, kind)
    );

    CREATE TABLE IF NOT EXISTS assignments (
      founder_id TEXT NOT NULL REFERENCES founders(id) ON DELETE CASCADE,
      challenge_id TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed')),
      PRIMARY KEY (founder_id, challenge_id)
    );

    CREATE TABLE IF NOT EXISTS connections (
      id TEXT PRIMARY KEY,
      seeker_id TEXT NOT NULL REFERENCES founders(id) ON DELETE CASCADE,
      matched_id TEXT NOT NULL REFERENCES founders(id) ON DELETE CASCADE,
      challenge_id TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'confirmed', 'completed', 'declined')),
      what_they_did TEXT NOT NULL DEFAULT '',
      biggest_lesson TEXT NOT NULL DEFAULT '',
      do_differently TEXT NOT NULL DEFAULT '',
      attribution TEXT NOT NULL DEFAULT 'attributed'
        CHECK (attribution IN ('attributed', 'anonymous')),
      created_at INTEGER NOT NULL,
      confirmed_at INTEGER,
      completed_at INTEGER
    );

    CREATE TABLE IF NOT EXISTS bookmarks (
      founder_id TEXT NOT NULL REFERENCES founders(id) ON DELETE CASCADE,
      connection_id TEXT NOT NULL REFERENCES connections(id) ON DELETE CASCADE,
      created_at INTEGER NOT NULL,
      PRIMARY KEY (founder_id, connection_id)
    );

    CREATE INDEX IF NOT EXISTS idx_connections_matched ON connections(matched_id, status);
    CREATE INDEX IF NOT EXISTS idx_connections_seeker ON connections(seeker_id, status);

    CREATE TABLE IF NOT EXISTS meta (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);
  return db;
}

// Survive Next.js dev-mode module reloads with a single shared handle.
const globalForDb = globalThis as unknown as { __huntDb?: Database.Database };

export function getDb(): Database.Database {
  if (!globalForDb.__huntDb) {
    globalForDb.__huntDb = createDb();
  }
  return globalForDb.__huntDb;
}

export type FounderRow = {
  id: string;
  code: string;
  name: string;
  company: string;
  industry: string;
  stage: string;
  wish_i_knew: string;
  avatar_emoji: string;
  avatar_color: string;
  created_at: number;
};

export type ConnectionRow = {
  id: string;
  seeker_id: string;
  matched_id: string;
  challenge_id: string;
  status: "pending" | "confirmed" | "completed" | "declined";
  what_they_did: string;
  biggest_lesson: string;
  do_differently: string;
  attribution: "attributed" | "anonymous";
  created_at: number;
  confirmed_at: number | null;
  completed_at: number | null;
};
