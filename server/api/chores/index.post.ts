import { db, schema } from '../../database'
import { requireAuth } from '../../utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const body = await readBody(event)

  if (!body.name) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Chore name is required',
    })
  }

  const result = db.insert(schema.chores).values({
    userId: user.id,
    name: body.name,
    description: body.description || null,
    color: body.color || '#6366f1',
    unitType: body.unitType || 'times',
    createdAt: new Date().toISOString(),
  }).returning().get()

  return { chore: result }
})

