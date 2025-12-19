import { db, schema } from '../../database'
import { requireAuth } from '../../utils/auth'
import { eq, and, gte, sql } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const query = getQuery(event)
  const days = Number(query.days) || 30

  const startDate = new Date()
  startDate.setDate(startDate.getDate() - days)
  const startDateStr = startDate.toISOString().split('T')[0]

  // Get entries grouped by chore for the time period
  const choreStats = db.select({
    choreId: schema.choreEntries.choreId,
    choreName: schema.chores.name,
    choreColor: schema.chores.color,
    count: sql<number>`count(*)`.as('count'),
  })
    .from(schema.choreEntries)
    .innerJoin(schema.chores, eq(schema.choreEntries.choreId, schema.chores.id))
    .where(and(
      eq(schema.choreEntries.userId, user.id),
      gte(schema.choreEntries.completedDate, startDateStr)
    ))
    .groupBy(schema.choreEntries.choreId)
    .orderBy(sql`count(*) DESC`)
    .all()

  // Get entries grouped by date for the time period
  const dailyStats = db.select({
    date: schema.choreEntries.completedDate,
    count: sql<number>`count(*)`.as('count'),
  })
    .from(schema.choreEntries)
    .where(and(
      eq(schema.choreEntries.userId, user.id),
      gte(schema.choreEntries.completedDate, startDateStr)
    ))
    .groupBy(schema.choreEntries.completedDate)
    .orderBy(schema.choreEntries.completedDate)
    .all()

  // Total entries
  const totalEntries = choreStats.reduce((sum, stat) => sum + stat.count, 0)

  return {
    choreStats,
    dailyStats,
    totalEntries,
    days,
  }
})

