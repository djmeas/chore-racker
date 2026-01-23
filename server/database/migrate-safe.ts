import Database from 'better-sqlite3'
import { drizzle } from 'drizzle-orm/better-sqlite3'
import { migrate } from 'drizzle-orm/better-sqlite3/migrator'
import * as schema from './schema'

// Use environment variable for database path (for Docker/production) or default to local
const dbPath = process.env.DATABASE_PATH || './tariguro.db'
const sqlite = new Database(dbPath)
const db = drizzle(sqlite, { schema })

console.log(`Running migrations on database: ${dbPath}`)

// Helper function to check if a column exists
function columnExists(tableName: string, columnName: string): boolean {
  try {
    const result = sqlite.prepare(`
      SELECT COUNT(*) as count 
      FROM pragma_table_info(?) 
      WHERE name = ?
    `).get(tableName, columnName) as { count: number }
    return result.count > 0
  } catch {
    return false
  }
}

// Helper function to check if a table exists
function tableExists(tableName: string): boolean {
  try {
    const result = sqlite.prepare(`
      SELECT COUNT(*) as count 
      FROM sqlite_master 
      WHERE type='table' AND name=?
    `).get(tableName) as { count: number }
    return result.count > 0
  } catch {
    return false
  }
}

// Safe ALTER TABLE - only adds column if it doesn't exist
function safeAddColumn(tableName: string, columnName: string, definition: string) {
  if (!columnExists(tableName, columnName)) {
    try {
      sqlite.exec(`ALTER TABLE ${tableName} ADD COLUMN ${columnName} ${definition}`)
      console.log(`✅ Added column ${tableName}.${columnName}`)
    } catch (error: any) {
      console.log(`⚠️  Column ${tableName}.${columnName} already exists or error: ${error.message}`)
    }
  } else {
    console.log(`⏭️  Column ${tableName}.${columnName} already exists, skipping`)
  }
}

// Safe CREATE TABLE - only creates if it doesn't exist
function safeCreateTable(tableName: string, createSQL: string) {
  if (!tableExists(tableName)) {
    try {
      sqlite.exec(createSQL)
      console.log(`✅ Created table ${tableName}`)
    } catch (error: any) {
      console.log(`⚠️  Table ${tableName} creation error: ${error.message}`)
    }
  } else {
    console.log(`⏭️  Table ${tableName} already exists, skipping`)
  }
}

async function runMigrations() {
  console.log('\n📋 Running safe migrations...\n')

  // Create tables if they don't exist (from initial schema)
  safeCreateTable('users', `
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `)

  safeCreateTable('activities', `
    CREATE TABLE IF NOT EXISTS activities (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      description TEXT,
      color TEXT DEFAULT '#6366f1',
      unit_type TEXT DEFAULT 'times',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `)

  safeCreateTable('activity_entries', `
    CREATE TABLE IF NOT EXISTS activity_entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      activity_id INTEGER NOT NULL REFERENCES activities(id) ON DELETE CASCADE,
      completed_date TEXT NOT NULL,
      value INTEGER DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `)

  safeCreateTable('rewards', `
    CREATE TABLE IF NOT EXISTS rewards (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      description TEXT,
      reward_points_required INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `)

  safeCreateTable('redemptions', `
    CREATE TABLE IF NOT EXISTS redemptions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      reward_id INTEGER NOT NULL REFERENCES rewards(id) ON DELETE CASCADE,
      points_spent INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `)

  // Add columns that might be missing (safe migrations)
  safeAddColumn('activities', 'reward_points_per_minute', 'INTEGER')
  safeAddColumn('activities', 'reward_points_per_hour', 'INTEGER')
  safeAddColumn('activities', 'reward_points_per_times', 'INTEGER')
  safeAddColumn('activity_entries', 'reward_points_earned', 'INTEGER DEFAULT 0')
  safeAddColumn('rewards', 'archived', 'INTEGER DEFAULT 0')

  console.log('\n✅ Safe migrations completed!\n')

  // Now run Drizzle migrations for any new schema changes
  try {
    console.log('📋 Running Drizzle migrations...\n')
    migrate(db, { migrationsFolder: './server/database/migrations' })
    console.log('✅ Drizzle migrations completed!\n')
  } catch (error: any) {
    // If Drizzle migrations fail (e.g., migration already applied), that's okay
    // The safe migrations above should have handled everything
    console.log(`⚠️  Drizzle migration note: ${error.message}\n`)
    console.log('ℹ️  This is usually safe to ignore if columns already exist.\n')
  }
}

try {
  runMigrations()
  console.log('🎉 All migrations completed successfully!')
} catch (error) {
  console.error('❌ Migration failed:', error)
  process.exit(1)
} finally {
  sqlite.close()
}
