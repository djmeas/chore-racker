import { db, schema } from '../../database'
import { requireAuth } from '../../utils/auth'
import { eq, and, asc } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const query = getQuery(event)
  const archived = query.archived === 'true'

  const rewards = await db.query.rewards.findMany({
    where: and(
      eq(schema.rewards.userId, user.id),
      eq(schema.rewards.archived, archived)
    ),
    orderBy: [asc(schema.rewards.rewardPointsRequired)],
  })

  return { rewards }
})
