import { db, schema } from '../../database'
import { requireAuth } from '../../utils/auth'
import { eq, and } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const id = Number(getRouterParam(event, 'id'))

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

  db.delete(schema.activities)
    .where(and(eq(schema.activities.id, id), eq(schema.activities.userId, user.id)))
    .run()

  return { success: true }
})
