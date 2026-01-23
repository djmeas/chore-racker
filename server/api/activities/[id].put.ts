import { db, schema } from '../../database'
import { requireAuth } from '../../utils/auth'
import { eq, and } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const id = Number(getRouterParam(event, 'id'))
  const body = await readBody(event)

  if (!body.name) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Activity name is required',
    })
  }

  // Check ownership
  const existing = await db.query.activities.findFirst({
    where: and(eq(schema.activities.id, id), eq(schema.activities.userId, user.id)),
  })

  if (!existing) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Activity not found',
    })
  }

  const result = db.update(schema.activities)
    .set({
      name: body.name,
      description: body.description !== undefined ? body.description : existing.description,
      color: body.color || existing.color,
      unitType: body.unitType || existing.unitType || 'times',
      rewardPointsPerMinute: body.rewardPointsPerMinute !== undefined ? body.rewardPointsPerMinute : existing.rewardPointsPerMinute,
      rewardPointsPerHour: body.rewardPointsPerHour !== undefined ? body.rewardPointsPerHour : existing.rewardPointsPerHour,
      rewardPointsPerTimes: body.rewardPointsPerTimes !== undefined ? body.rewardPointsPerTimes : existing.rewardPointsPerTimes,
    })
    .where(and(eq(schema.activities.id, id), eq(schema.activities.userId, user.id)))
    .returning()
    .get()

  return { activity: result }
})
