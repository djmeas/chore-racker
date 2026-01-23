import { db, schema } from '../../database'
import { requireAuth } from '../../utils/auth'
import { eq, and } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const id = Number(getRouterParam(event, 'id'))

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

  db.delete(schema.activityEntries)
    .where(and(eq(schema.activityEntries.id, id), eq(schema.activityEntries.userId, user.id)))
    .run()

  return { success: true }
})

