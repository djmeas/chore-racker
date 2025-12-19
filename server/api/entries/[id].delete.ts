import { db, schema } from '../../database'
import { requireAuth } from '../../utils/auth'
import { eq, and } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const id = Number(getRouterParam(event, 'id'))

  // Check ownership
  const existing = await db.query.choreEntries.findFirst({
    where: and(eq(schema.choreEntries.id, id), eq(schema.choreEntries.userId, user.id)),
  })

  if (!existing) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Entry not found',
    })
  }

  db.delete(schema.choreEntries)
    .where(and(eq(schema.choreEntries.id, id), eq(schema.choreEntries.userId, user.id)))
    .run()

  return { success: true }
})

