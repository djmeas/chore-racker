interface Chore {
  id: number
  userId: number
  name: string
  description: string | null
  color: string
  unitType: string
  createdAt: string
}

export const useChores = () => {
  const chores = useState<Chore[]>('chores', () => [])
  const isLoading = useState<boolean>('chores-loading', () => false)

  const fetchChores = async () => {
    isLoading.value = true
    try {
      const { data } = await useFetch('/api/chores')
      chores.value = data.value?.chores || []
    } catch (error) {
      console.error('Failed to fetch chores:', error)
    } finally {
      isLoading.value = false
    }
  }

  const createChore = async (name: string, description?: string, color?: string, unitType?: string) => {
    const response = await $fetch('/api/chores', {
      method: 'POST',
      body: { name, description, color, unitType },
    })
    chores.value = [response.chore, ...chores.value]
    return response.chore
  }

  const updateChore = async (id: number, name: string, description?: string, color?: string, unitType?: string) => {
    const response = await $fetch(`/api/chores/${id}`, {
      method: 'PUT',
      body: { name, description, color, unitType },
    })
    const index = chores.value.findIndex(c => c.id === id)
    if (index !== -1) {
      chores.value[index] = response.chore
    }
    return response.chore
  }

  const deleteChore = async (id: number) => {
    await $fetch(`/api/chores/${id}`, { method: 'DELETE' })
    chores.value = chores.value.filter(c => c.id !== id)
  }

  return {
    chores,
    isLoading,
    fetchChores,
    createChore,
    updateChore,
    deleteChore,
  }
}

