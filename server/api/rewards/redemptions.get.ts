import { db, schema } from '../../database'
import { requireAuth } from '../../utils/auth'
import { eq, desc } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)

  // Fetch redemptions with reward details
  const redemptions = await db.select({
    id: schema.redemptions.id,
    userId: schema.redemptions.userId,
    rewardId: schema.redemptions.rewardId,
    pointsSpent: schema.redemptions.pointsSpent,
    createdAt: schema.redemptions.createdAt,
    rewardName: schema.rewards.name,
    rewardDescription: schema.rewards.description,
  })
    .from(schema.redemptions)
    .innerJoin(schema.rewards, eq(schema.redemptions.rewardId, schema.rewards.id))
    .where(eq(schema.redemptions.userId, user.id))
    .orderBy(desc(schema.redemptions.createdAt))
    .all()

  return { redemptions }
})
