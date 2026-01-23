interface Reward {
  id: number
  userId: number
  name: string
  description: string | null
  rewardPointsRequired: number
  archived: boolean
  createdAt: string
}

interface Redemption {
  id: number
  userId: number
  rewardId: number
  pointsSpent: number
  createdAt: string
  rewardName: string
  rewardDescription: string | null
}

export const useRewards = () => {
  const rewards = useState<Reward[]>('rewards', () => [])
  const archivedRewards = useState<Reward[]>('archived-rewards', () => [])
  const redemptions = useState<Redemption[]>('redemptions', () => [])
  const totalPoints = useState<number>('total-points', () => 0)
  const isLoading = useState<boolean>('rewards-loading', () => false)
  const isRedeeming = useState<boolean>('rewards-redeeming', () => false)

  const fetchBalance = async () => {
    try {
      const { data } = await useFetch('/api/rewards/balance')
      totalPoints.value = data.value?.totalPoints || 0
    } catch (error) {
      console.error('Failed to fetch reward points balance:', error)
    }
  }

  const fetchRewards = async (archived: boolean = false) => {
    isLoading.value = true
    try {
      const response = await $fetch(`/api/rewards?archived=${archived}`)
      const rewardsList = (response.rewards || []).map((r: any) => ({
        ...r,
        archived: r.archived ?? false,
      }))
      if (archived) {
        archivedRewards.value = rewardsList
      } else {
        rewards.value = rewardsList
      }
    } catch (error) {
      console.error('Failed to fetch rewards:', error)
      if (archived) {
        archivedRewards.value = []
      } else {
        rewards.value = []
      }
    } finally {
      isLoading.value = false
    }
  }

  const createReward = async (name: string, description?: string, rewardPointsRequired?: number) => {
    const response = await $fetch('/api/rewards', {
      method: 'POST',
      body: { name, description, rewardPointsRequired },
    })
    const reward = { ...response.reward, archived: response.reward.archived ?? false }
    rewards.value = [reward, ...rewards.value]
    return reward
  }

  const redeemReward = async (rewardId: number) => {
    isRedeeming.value = true
    try {
      const response = await $fetch(`/api/rewards/${rewardId}/redeem`, {
        method: 'POST',
      })
      // Add to redemptions list
      redemptions.value = [response.redemption, ...redemptions.value]
      // Refresh balance
      await fetchBalance()
      return response.redemption
    } catch (error) {
      console.error('Failed to redeem reward:', error)
      throw error
    } finally {
      isRedeeming.value = false
    }
  }

  const fetchRedemptions = async () => {
    try {
      const { data } = await useFetch('/api/rewards/redemptions', {
        key: 'redemptions',
        server: false,
      })
      redemptions.value = data.value?.redemptions || []
    } catch (error) {
      console.error('Failed to fetch redemptions:', error)
    }
  }

  const updateReward = async (id: number, name: string, description?: string, rewardPointsRequired?: number) => {
    const response = await $fetch(`/api/rewards/${id}`, {
      method: 'PUT',
      body: { name, description, rewardPointsRequired },
    })
    const reward = { ...response.reward, archived: response.reward.archived ?? false }
    const index = rewards.value.findIndex(r => r.id === id)
    if (index !== -1) {
      rewards.value[index] = reward
    }
    return reward
  }

  const deleteReward = async (id: number) => {
    // Soft delete: Archive the reward
    const response = await $fetch(`/api/rewards/${id}`, { method: 'DELETE' })
    const reward = { ...response.reward, archived: response.reward.archived ?? false }
    rewards.value = rewards.value.filter(r => r.id !== id)
    // Refresh archived rewards to include the newly archived one
    await fetchRewards(true)
    return reward
  }

  const archiveReward = async (id: number) => {
    const response = await $fetch(`/api/rewards/${id}/archive`, {
      method: 'POST',
      body: { archived: true },
    })
    const reward = { ...response.reward, archived: response.reward.archived ?? false }
    rewards.value = rewards.value.filter(r => r.id !== id)
    // Refresh archived rewards
    await fetchRewards(true)
    return reward
  }

  const unarchiveReward = async (id: number) => {
    const response = await $fetch(`/api/rewards/${id}/archive`, {
      method: 'POST',
      body: { archived: false },
    })
    const reward = { ...response.reward, archived: response.reward.archived ?? false }
    archivedRewards.value = archivedRewards.value.filter(r => r.id !== id)
    // Refresh active rewards
    await fetchRewards(false)
    return reward
  }

  return {
    rewards,
    archivedRewards,
    redemptions,
    totalPoints,
    isLoading,
    isRedeeming,
    fetchBalance,
    fetchRewards,
    fetchRedemptions,
    createReward,
    updateReward,
    deleteReward,
    archiveReward,
    unarchiveReward,
    redeemReward,
  }
}
