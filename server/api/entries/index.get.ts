import { db, schema } from '../../database'
import { requireAuth } from '../../utils/auth'
import { eq, desc } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const query = getQuery(event)
  const limit = Number(query.limit) || 50

  const entries = db.select({
    id: schema.choreEntries.id,
    choreId: schema.choreEntries.choreId,
    completedDate: schema.choreEntries.completedDate,
    value: schema.choreEntries.value,
    createdAt: schema.choreEntries.createdAt,
    choreName: schema.chores.name,
    choreColor: schema.chores.color,
    choreUnitType: schema.chores.unitType,
  })
    .from(schema.choreEntries)
    .innerJoin(schema.chores, eq(schema.choreEntries.choreId, schema.chores.id))
    .where(eq(schema.choreEntries.userId, user.id))
    .orderBy(desc(schema.choreEntries.completedDate), desc(schema.choreEntries.createdAt))
    .limit(limit)
    .all()

  return { entries }
})

