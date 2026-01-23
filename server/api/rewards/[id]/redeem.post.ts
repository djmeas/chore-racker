import { db, schema } from '../../../database'
import { requireAuth } from '../../../utils/auth'
import { eq, and, sql } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const rewardId = Number(getRouterParam(event, 'id'))

  // Verify reward belongs to user
  const reward = await db.query.rewards.findFirst({
    where: and(eq(schema.rewards.id, rewardId), eq(schema.rewards.userId, user.id)),
  })

  if (!reward) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Reward not found',
    })
  }

  // Calculate current balance
  const earnedResult = db.select({
    totalEarned: sql<number>`COALESCE(SUM(${schema.activityEntries.rewardPointsEarned}), 0)`.as('totalEarned'),
  })
    .from(schema.activityEntries)
    .where(eq(schema.activityEntries.userId, user.id))
    .get()

  const redeemedResult = db.select({
    totalRedeemed: sql<number>`COALESCE(SUM(${schema.redemptions.pointsSpent}), 0)`.as('totalRedeemed'),
  })
    .from(schema.redemptions)
    .where(eq(schema.redemptions.userId, user.id))
    .get()

  const totalEarned = earnedResult?.totalEarned || 0
  const totalRedeemed = redeemedResult?.totalRedeemed || 0
  const availablePoints = Math.max(0, totalEarned - totalRedeemed)

  // Check if user has enough points
  if (availablePoints < reward.rewardPointsRequired) {
    throw createError({
      statusCode: 400,
      statusMessage: `Insufficient points. You have ${availablePoints} points, but need ${reward.rewardPointsRequired} points.`,
    })
  }

  // Create redemption record
  const redemption = db.insert(schema.redemptions).values({
    userId: user.id,
    rewardId: reward.id,
    pointsSpent: reward.rewardPointsRequired,
    createdAt: new Date().toISOString(),
  }).returning().get()

  return {
    redemption: {
      ...redemption,
      rewardName: reward.name,
      rewardDescription: reward.description,
    },
  }
})
