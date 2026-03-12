/**
 * lib/db.ts
 * Local SQLite database — өгөгдөл зөвхөн device дээр хадгалагдана.
 * Суулгах: npx expo install expo-sqlite
 */
import * as SQLite from 'expo-sqlite';

let _db: SQLite.SQLiteDatabase | null = null;

export async function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (_db) return _db;
  _db = await SQLite.openDatabaseAsync('oki.db');
  await initSchema(_db);
  return _db;
}

async function initSchema(db: SQLite.SQLiteDatabase) {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS user (
      id            TEXT PRIMARY KEY,
      name          TEXT UNIQUE NOT NULL,
      gender        TEXT,
      password      TEXT NOT NULL,
      country       TEXT,
      province      TEXT,
      location      TEXT,
      birth_year    INTEGER,
      birth_month   INTEGER,
      birth_day     INTEGER,
      security_question TEXT,
      security_answer   TEXT,
      theme         TEXT DEFAULT 'village',
      mascot        TEXT DEFAULT 'panda',
      created_at    TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS period_logs (
      id            TEXT PRIMARY KEY,
      start_date    TEXT NOT NULL,
      duration_days INTEGER DEFAULT 5,
      notes         TEXT,
      created_at    TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS period_profile (
      user_id          TEXT PRIMARY KEY,
      height_cm        REAL,
      weight_kg        REAL,
      last_start_month INTEGER,
      last_start_day   INTEGER,
      last_duration    INTEGER,
      cycle_days       INTEGER,
      setup_done       INTEGER DEFAULT 0
    );
  `);

  // Migration: хуучин DB-д theme/mascot багана байхгүй байж болно
  try { await db.execAsync(`ALTER TABLE user ADD COLUMN theme  TEXT DEFAULT 'village'`); } catch {}
  try { await db.execAsync(`ALTER TABLE user ADD COLUMN mascot TEXT DEFAULT 'panda'`);   } catch {}
}
