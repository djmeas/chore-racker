import { db, schema } from '../../database'
import { requireAuth } from '../../utils/auth'
import { calculateRewardPoints } from '../../utils/rewards'
import { eq, and } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const body = await readBody(event)

  if (!body.activityId || !body.completedDate) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Activity and date are required',
    })
  }

  // Verify activity belongs to user
  const activity = await db.query.activities.findFirst({
    where: and(eq(schema.activities.id, body.activityId), eq(schema.activities.userId, user.id)),
  })

  if (!activity) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Activity not found',
    })
  }

  const entryValue = body.value || 1
  const rewardPointsEarned = calculateRewardPoints(activity, entryValue)

  const result = db.insert(schema.activityEntries).values({
    userId: user.id,
    activityId: body.activityId,
    completedDate: body.completedDate,
    value: entryValue,
    rewardPointsEarned: rewardPointsEarned,
    createdAt: new Date().toISOString(),
  }).returning().get()

  return {
    entry: {
      ...result,
      activityName: activity.name,
      activityColor: activity.color,
      activityUnitType: activity.unitType,
    },
  }
})

