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

  // Get entries grouped by activity for the time period
  const activityStats = db.select({
    activityId: schema.activityEntries.activityId,
    activityName: schema.activities.name,
    activityColor: schema.activities.color,
    count: sql<number>`count(*)`.as('count'),
  })
    .from(schema.activityEntries)
    .innerJoin(schema.activities, eq(schema.activityEntries.activityId, schema.activities.id))
    .where(and(
      eq(schema.activityEntries.userId, user.id),
      gte(schema.activityEntries.completedDate, startDateStr)
    ))
    .groupBy(schema.activityEntries.activityId)
    .orderBy(sql`count(*) DESC`)
    .all()

  // Get entries grouped by date for the time period
  const dailyStats = db.select({
    date: schema.activityEntries.completedDate,
    count: sql<number>`count(*)`.as('count'),
  })
    .from(schema.activityEntries)
    .where(and(
      eq(schema.activityEntries.userId, user.id),
      gte(schema.activityEntries.completedDate, startDateStr)
    ))
    .groupBy(schema.activityEntries.completedDate)
    .orderBy(schema.activityEntries.completedDate)
    .all()

  // Total entries
  const totalEntries = activityStats.reduce((sum, stat) => sum + stat.count, 0)

  return {
    activityStats,
    dailyStats,
    totalEntries,
    days,
  }
})

