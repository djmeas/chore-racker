interface ActivityEntry {
  id: number
  activityId: number
  completedDate: string
  value: number
  rewardPointsEarned: number
  createdAt: string
  activityName: string
  activityColor: string
  activityUnitType: string
}

export const useEntries = () => {
  const entries = useState<ActivityEntry[]>('entries', () => [])
  const isLoading = useState<boolean>('entries-loading', () => false)

  const fetchEntries = async (limit: number = 50) => {
    if (isLoading.value) return // Prevent concurrent fetches
    isLoading.value = true
    try {
      const response = await $fetch(`/api/entries?limit=${limit}`)
      entries.value = response.entries || []
    } catch (error) {
      console.error('Failed to fetch entries:', error)
      entries.value = []
    } finally {
      isLoading.value = false
    }
  }

  const createEntry = async (activityId: number, completedDate: string, value: number = 1) => {
    const response = await $fetch('/api/entries', {
      method: 'POST',
      body: { activityId, completedDate, value },
    })
    entries.value = [response.entry, ...entries.value]
    return response.entry
  }

  const updateEntry = async (id: number, completedDate: string, value: number) => {
    const response = await $fetch(`/api/entries/${id}`, {
      method: 'PUT',
      body: { completedDate, value },
    })
    const index = entries.value.findIndex(e => e.id === id)
    if (index !== -1) {
      entries.value[index] = response.entry
    }
    return response.entry
  }

  const deleteEntry = async (id: number) => {
    await $fetch(`/api/entries/${id}`, { method: 'DELETE' })
    entries.value = entries.value.filter(e => e.id !== id)
  }

  return {
    entries,
    isLoading,
    fetchEntries,
    createEntry,
    updateEntry,
    deleteEntry,
  }
}

