import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core'

export const users = sqliteTable('users', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  username: text('username').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  createdAt: text('created_at').notNull().default(new Date().toISOString()),
})

export const chores = sqliteTable('chores', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  description: text('description'),
  color: text('color').default('#6366f1'),
  unitType: text('unit_type').default('times'), // 'minutes', 'hours', 'times'
  createdAt: text('created_at').notNull().default(new Date().toISOString()),
})

export const choreEntries = sqliteTable('chore_entries', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  choreId: integer('chore_id').notNull().references(() => chores.id, { onDelete: 'cascade' }),
  completedDate: text('completed_date').notNull(),
  value: integer('value').default(1), // The amount (e.g., 30 minutes, 2 hours, 1 time)
  createdAt: text('created_at').notNull().default(new Date().toISOString()),
})

export type User = typeof users.$inferSelect
export type NewUser = typeof users.$inferInsert
export type Chore = typeof chores.$inferSelect
export type NewChore = typeof chores.$inferInsert
export type ChoreEntry = typeof choreEntries.$inferSelect
export type NewChoreEntry = typeof choreEntries.$inferInsert

