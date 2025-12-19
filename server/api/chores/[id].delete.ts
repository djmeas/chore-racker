import { db, schema } from '../../database'
import { requireAuth } from '../../utils/auth'
import { eq, and } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const id = Number(getRouterParam(event, 'id'))

  // Check ownership
  const existing = await db.query.chores.findFirst({
    where: and(eq(schema.chores.id, id), eq(schema.chores.userId, user.id)),
  })

  if (!existing) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Chore not found',
    })
  }

  db.delete(schema.chores)
    .where(and(eq(schema.chores.id, id), eq(schema.chores.userId, user.id)))
    .run()

  return { success: true }
})

