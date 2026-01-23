import { db, schema } from '../../database'
import { requireAuth } from '../../utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const body = await readBody(event)

  if (!body.name || !body.name.trim()) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Reward name is required',
    })
  }

  if (!body.rewardPointsRequired || body.rewardPointsRequired < 1) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Reward points required must be at least 1',
    })
  }

  const result = db.insert(schema.rewards).values({
    userId: user.id,
    name: body.name.trim(),
    description: body.description?.trim() || null,
    rewardPointsRequired: body.rewardPointsRequired,
    createdAt: new Date().toISOString(),
  }).returning().get()

  return { reward: result }
})
