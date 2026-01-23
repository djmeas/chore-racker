import { db, schema } from '../../database'
import { requireAuth } from '../../utils/auth'
import { eq, desc } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const query = getQuery(event)
  const limit = Number(query.limit) || 50

  const entries = db.select({
    id: schema.activityEntries.id,
    activityId: schema.activityEntries.activityId,
    completedDate: schema.activityEntries.completedDate,
    value: schema.activityEntries.value,
    rewardPointsEarned: schema.activityEntries.rewardPointsEarned,
    createdAt: schema.activityEntries.createdAt,
    activityName: schema.activities.name,
    activityColor: schema.activities.color,
    activityUnitType: schema.activities.unitType,
  })
    .from(schema.activityEntries)
    .innerJoin(schema.activities, eq(schema.activityEntries.activityId, schema.activities.id))
    .where(eq(schema.activityEntries.userId, user.id))
    .orderBy(desc(schema.activityEntries.completedDate), desc(schema.activityEntries.createdAt))
    .limit(limit)
    .all()

  return { entries }
})

