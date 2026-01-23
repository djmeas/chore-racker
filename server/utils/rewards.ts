import type { Activity } from '../database/schema'

/**
 * Calculate reward points earned for an activity entry
 * @param activity - The activity with reward point configuration
 * @param entryValue - The value of the entry (e.g., 30 minutes, 2 hours, 1 time)
 * @returns The calculated reward points (0 if no reward points configured)
 */
export function calculateRewardPoints(activity: Activity, entryValue: number): number {
  if (!entryValue || entryValue <= 0) {
    return 0
  }

  switch (activity.unitType) {
    case 'minutes':
      if (activity.rewardPointsPerMinute) {
        return Math.round(entryValue * activity.rewardPointsPerMinute)
      }
      break
    case 'hours':
      if (activity.rewardPointsPerHour) {
        return Math.round(entryValue * activity.rewardPointsPerHour)
      }
      break
    case 'times':
      if (activity.rewardPointsPerTimes) {
        return Math.round(entryValue * activity.rewardPointsPerTimes)
      }
      break
  }

  return 0
}
