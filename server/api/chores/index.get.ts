import { db, schema } from '../../database'
import { requireAuth } from '../../utils/auth'
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)

  const chores = await db.query.chores.findMany({
    where: eq(schema.chores.userId, user.id),
    orderBy: (chores, { desc }) => [desc(chores.createdAt)],
  })

  return { chores }
})

