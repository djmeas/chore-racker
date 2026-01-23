import { db, schema } from '../../database'
import { requireAuth } from '../../utils/auth'
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)

  const activities = await db.query.activities.findMany({
    where: eq(schema.activities.userId, user.id),
    orderBy: (activities, { desc }) => [desc(activities.createdAt)],
  })

  return { activities }
})
