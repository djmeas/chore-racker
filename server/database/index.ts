import Database from 'better-sqlite3'
import { drizzle } from 'drizzle-orm/better-sqlite3'
import * as schema from './schema'

// Use environment variable for database path (for Docker) or default to local
const dbPath = process.env.DATABASE_PATH || './tariguro.db'
const sqlite = new Database(dbPath)
export const db = drizzle(sqlite, { schema })

// Initialize database tables
sqlite.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS activities (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    color TEXT DEFAULT '#6366f1',
    unit_type TEXT DEFAULT 'times',
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS activity_entries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    activity_id INTEGER NOT NULL REFERENCES activities(id) ON DELETE CASCADE,
    completed_date TEXT NOT NULL,
    value INTEGER DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS rewards (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    reward_points_required INTEGER NOT NULL,
    archived INTEGER DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS redemptions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    reward_id INTEGER NOT NULL REFERENCES rewards(id) ON DELETE CASCADE,
    points_spent INTEGER NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
`)

// Run migrations (safe to fail if column already exists)
try {
  sqlite.exec(`ALTER TABLE activities ADD COLUMN unit_type TEXT DEFAULT 'times'`)
} catch {
  // Column already exists, ignore
}

try {
  sqlite.exec(`ALTER TABLE activity_entries ADD COLUMN value INTEGER DEFAULT 1`)
} catch {
  // Column already exists, ignore
}

// Add reward points columns (safe to fail if column already exists)
try {
  sqlite.exec(`ALTER TABLE activities ADD COLUMN reward_points_per_minute INTEGER`)
} catch {
  // Column already exists, ignore
}

try {
  sqlite.exec(`ALTER TABLE activities ADD COLUMN reward_points_per_hour INTEGER`)
} catch {
  // Column already exists, ignore
}

try {
  sqlite.exec(`ALTER TABLE activities ADD COLUMN reward_points_per_times INTEGER`)
} catch {
  // Column already exists, ignore
}

try {
  sqlite.exec(`ALTER TABLE activity_entries ADD COLUMN reward_points_earned INTEGER DEFAULT 0`)
} catch {
  // Column already exists, ignore
}

try {
  sqlite.exec(`ALTER TABLE rewards ADD COLUMN archived INTEGER DEFAULT 0`)
} catch {
  // Column already exists, ignore
}

export { schema }

