import { db, schema } from '../../database'
import { requireAuth } from '../../utils/auth'
import { eq, and } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const body = await readBody(event)

  if (!body.choreId || !body.completedDate) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Chore and date are required',
    })
  }

  // Verify chore belongs to user
  const chore = await db.query.chores.findFirst({
    where: and(eq(schema.chores.id, body.choreId), eq(schema.chores.userId, user.id)),
  })

  if (!chore) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Chore not found',
    })
  }

  const result = db.insert(schema.choreEntries).values({
    userId: user.id,
    choreId: body.choreId,
    completedDate: body.completedDate,
    value: body.value || 1,
    createdAt: new Date().toISOString(),
  }).returning().get()

  return {
    entry: {
      ...result,
      choreName: chore.name,
      choreColor: chore.color,
      choreUnitType: chore.unitType,
    },
  }
})

