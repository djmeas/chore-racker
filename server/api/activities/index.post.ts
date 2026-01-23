import { db, schema } from '../../database'
import { requireAuth } from '../../utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const body = await readBody(event)

  if (!body.name) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Activity name is required',
    })
  }

  const result = db.insert(schema.activities).values({
    userId: user.id,
    name: body.name,
    description: body.description || null,
    color: body.color || '#6366f1',
    unitType: body.unitType || 'times',
    rewardPointsPerMinute: body.rewardPointsPerMinute !== undefined ? body.rewardPointsPerMinute : null,
    rewardPointsPerHour: body.rewardPointsPerHour !== undefined ? body.rewardPointsPerHour : null,
    rewardPointsPerTimes: body.rewardPointsPerTimes !== undefined ? body.rewardPointsPerTimes : null,
    createdAt: new Date().toISOString(),
  }).returning().get()

  return { activity: result }
})
