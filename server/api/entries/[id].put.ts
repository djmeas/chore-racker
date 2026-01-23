import { db, schema } from '../../database'
import { requireAuth } from '../../utils/auth'
import { calculateRewardPoints } from '../../utils/rewards'
import { eq, and } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const id = Number(getRouterParam(event, 'id'))
  const body = await readBody(event)

  // Check ownership
  const existing = await db.query.activityEntries.findFirst({
    where: and(eq(schema.activityEntries.id, id), eq(schema.activityEntries.userId, user.id)),
  })

  if (!existing) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Entry not found',
    })
  }

  // Get the activity details for the response and reward calculation
  const activity = await db.query.activities.findFirst({
    where: eq(schema.activities.id, existing.activityId),
  })

  if (!activity) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Activity not found',
    })
  }

  const newValue = body.value !== undefined ? body.value : existing.value
  const rewardPointsEarned = calculateRewardPoints(activity, newValue)

  const result = db.update(schema.activityEntries)
    .set({
      completedDate: body.completedDate || existing.completedDate,
      value: newValue,
      rewardPointsEarned: rewardPointsEarned,
    })
    .where(and(eq(schema.activityEntries.id, id), eq(schema.activityEntries.userId, user.id)))
    .returning()
    .get()

  return {
    entry: {
      ...result,
      activityName: activity.name,
      activityColor: activity.color,
      activityUnitType: activity.unitType,
    },
  }
})

