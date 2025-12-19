import { db, schema } from '../../database'
import { requireAuth } from '../../utils/auth'
import { eq, and } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const id = Number(getRouterParam(event, 'id'))
  const body = await readBody(event)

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

  // Get the chore details for the response
  const chore = await db.query.chores.findFirst({
    where: eq(schema.chores.id, existing.choreId),
  })

  const result = db.update(schema.choreEntries)
    .set({
      completedDate: body.completedDate || existing.completedDate,
      value: body.value !== undefined ? body.value : existing.value,
    })
    .where(and(eq(schema.choreEntries.id, id), eq(schema.choreEntries.userId, user.id)))
    .returning()
    .get()

  return {
    entry: {
      ...result,
      choreName: chore?.name,
      choreColor: chore?.color,
      choreUnitType: chore?.unitType,
    },
  }
})

