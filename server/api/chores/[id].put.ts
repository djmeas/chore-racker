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
      statusMessage: 'Chore name is required',
    })
  }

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

  const result = db.update(schema.chores)
    .set({
      name: body.name,
      description: body.description || null,
      color: body.color || existing.color,
      unitType: body.unitType || existing.unitType || 'times',
    })
    .where(and(eq(schema.chores.id, id), eq(schema.chores.userId, user.id)))
    .returning()
    .get()

  return { chore: result }
})

