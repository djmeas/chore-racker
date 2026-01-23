import { db, schema } from '../../database'
import { requireAuth } from '../../utils/auth'
import { eq, and } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const id = Number(getRouterParam(event, 'id'))
  const body = await readBody(event)

  // Check ownership
  const existing = await db.query.rewards.findFirst({
    where: and(eq(schema.rewards.id, id), eq(schema.rewards.userId, user.id)),
  })

  if (!existing) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Reward not found',
    })
  }

  if (body.rewardPointsRequired !== undefined && body.rewardPointsRequired < 1) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Reward points required must be at least 1',
    })
  }

  const result = db.update(schema.rewards)
    .set({
      name: body.name !== undefined ? body.name.trim() : existing.name,
      description: body.description !== undefined ? (body.description.trim() || null) : existing.description,
      rewardPointsRequired: body.rewardPointsRequired !== undefined ? body.rewardPointsRequired : existing.rewardPointsRequired,
    })
    .where(and(eq(schema.rewards.id, id), eq(schema.rewards.userId, user.id)))
    .returning()
    .get()

  return { reward: result }
})
