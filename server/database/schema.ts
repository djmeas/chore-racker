import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core'

export const users = sqliteTable('users', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  username: text('username').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  createdAt: text('created_at').notNull().default(new Date().toISOString()),
})

export const activities = sqliteTable('activities', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  description: text('description'),
  color: text('color').default('#6366f1'),
  unitType: text('unit_type').default('times'), // 'minutes', 'hours', 'times'
  rewardPointsPerMinute: integer('reward_points_per_minute'),
  rewardPointsPerHour: integer('reward_points_per_hour'),
  rewardPointsPerTimes: integer('reward_points_per_times'),
  createdAt: text('created_at').notNull().default(new Date().toISOString()),
})

export const activityEntries = sqliteTable('activity_entries', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  activityId: integer('activity_id').notNull().references(() => activities.id, { onDelete: 'cascade' }),
  completedDate: text('completed_date').notNull(),
  value: integer('value').default(1), // The amount (e.g., 30 minutes, 2 hours, 1 time)
  rewardPointsEarned: integer('reward_points_earned').default(0),
  createdAt: text('created_at').notNull().default(new Date().toISOString()),
})

export const rewards = sqliteTable('rewards', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  description: text('description'),
  rewardPointsRequired: integer('reward_points_required').notNull(),
  archived: integer('archived', { mode: 'boolean' }).default(false),
  createdAt: text('created_at').notNull().default(new Date().toISOString()),
})

export const redemptions = sqliteTable('redemptions', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  rewardId: integer('reward_id').notNull().references(() => rewards.id, { onDelete: 'cascade' }),
  pointsSpent: integer('points_spent').notNull(),
  createdAt: text('created_at').notNull().default(new Date().toISOString()),
})

export type User = typeof users.$inferSelect
export type NewUser = typeof users.$inferInsert
export type Activity = typeof activities.$inferSelect
export type NewActivity = typeof activities.$inferInsert
export type ActivityEntry = typeof activityEntries.$inferSelect
export type NewActivityEntry = typeof activityEntries.$inferInsert
export type Reward = typeof rewards.$inferSelect
export type NewReward = typeof rewards.$inferInsert
export type Redemption = typeof redemptions.$inferSelect
export type NewRedemption = typeof redemptions.$inferInsert

