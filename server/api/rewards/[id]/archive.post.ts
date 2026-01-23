import { db, schema } from '../../../database'
import { requireAuth } from '../../../utils/auth'
import { eq, and } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const id = Number(getRouterParam(event, 'id'))
  const body = await readBody(event)
  const archived = body.archived !== undefined ? body.archived : true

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

  const result = db.update(schema.rewards)
    .set({ archived })
    .where(and(eq(schema.rewards.id, id), eq(schema.rewards.userId, user.id)))
    .returning()
    .get()

  return { reward: result }
})
