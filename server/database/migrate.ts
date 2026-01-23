import Database from 'better-sqlite3'
import { drizzle } from 'drizzle-orm/better-sqlite3'
import { migrate } from 'drizzle-orm/better-sqlite3/migrator'
import * as schema from './schema'

// Use environment variable for database path (for Docker/production) or default to local
const dbPath = process.env.DATABASE_PATH || './tariguro.db'
const sqlite = new Database(dbPath)
const db = drizzle(sqlite, { schema })

console.log(`Running migrations on database: ${dbPath}`)

try {
  migrate(db, { migrationsFolder: './server/database/migrations' })
  console.log('✅ Migrations completed successfully!')
} catch (error) {
  console.error('❌ Migration failed:', error)
  process.exit(1)
} finally {
  sqlite.close()
}
