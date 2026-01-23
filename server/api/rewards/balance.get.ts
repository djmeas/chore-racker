import { db, schema } from '../../database'
import { requireAuth } from '../../utils/auth'
import { eq, sql } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)

  // Calculate total points earned from all activity entries
  const earnedResult = db.select({
    totalEarned: sql<number>`COALESCE(SUM(${schema.activityEntries.rewardPointsEarned}), 0)`.as('totalEarned'),
  })
    .from(schema.activityEntries)
    .where(eq(schema.activityEntries.userId, user.id))
    .get()

  // Calculate total points spent on redemptions
  const redeemedResult = db.select({
    totalRedeemed: sql<number>`COALESCE(SUM(${schema.redemptions.pointsSpent}), 0)`.as('totalRedeemed'),
  })
    .from(schema.redemptions)
    .where(eq(schema.redemptions.userId, user.id))
    .get()

  const totalEarned = earnedResult?.totalEarned || 0
  const totalRedeemed = redeemedResult?.totalRedeemed || 0
  const availablePoints = Math.max(0, totalEarned - totalRedeemed)

  return {
    totalPoints: availablePoints,
    totalEarned,
    totalRedeemed,
  }
})
