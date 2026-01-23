interface Activity {
  id: number
  userId: number
  name: string
  description: string | null
  color: string
  unitType: string
  rewardPointsPerMinute: number | null
  rewardPointsPerHour: number | null
  rewardPointsPerTimes: number | null
  createdAt: string
}

export const useActivities = () => {
  const activities = useState<Activity[]>('activities', () => [])
  const isLoading = useState<boolean>('activities-loading', () => false)

  const fetchActivities = async () => {
    if (isLoading.value) return // Prevent concurrent fetches
    isLoading.value = true
    try {
      const response = await $fetch('/api/activities')
      activities.value = response.activities || []
    } catch (error) {
      console.error('Failed to fetch activities:', error)
      activities.value = []
    } finally {
      isLoading.value = false
    }
  }

  const createActivity = async (
    name: string,
    description?: string,
    color?: string,
    unitType?: string,
    rewardPointsPerMinute?: number | null,
    rewardPointsPerHour?: number | null,
    rewardPointsPerTimes?: number | null
  ) => {
    const response = await $fetch('/api/activities', {
      method: 'POST',
      body: {
        name,
        description,
        color,
        unitType,
        rewardPointsPerMinute,
        rewardPointsPerHour,
        rewardPointsPerTimes,
      },
    })
    activities.value = [response.activity, ...activities.value]
    return response.activity
  }

  const updateActivity = async (
    id: number,
    name: string,
    description?: string,
    color?: string,
    unitType?: string,
    rewardPointsPerMinute?: number | null,
    rewardPointsPerHour?: number | null,
    rewardPointsPerTimes?: number | null
  ) => {
    const response = await $fetch(`/api/activities/${id}`, {
      method: 'PUT',
      body: {
        name,
        description,
        color,
        unitType,
        rewardPointsPerMinute,
        rewardPointsPerHour,
        rewardPointsPerTimes,
      },
    })
    const index = activities.value.findIndex(a => a.id === id)
    if (index !== -1) {
      activities.value[index] = response.activity
    }
    return response.activity
  }

  const deleteActivity = async (id: number) => {
    await $fetch(`/api/activities/${id}`, { method: 'DELETE' })
    activities.value = activities.value.filter(a => a.id !== id)
  }

  return {
    activities,
    isLoading,
    fetchActivities,
    createActivity,
    updateActivity,
    deleteActivity,
  }
}
