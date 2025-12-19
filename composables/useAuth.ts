interface User {
  id: number
  username: string
}

export const useAuth = () => {
  const user = useState<User | null>('auth-user', () => null)
  const isLoading = useState<boolean>('auth-loading', () => true)

  const fetchUser = async () => {
    try {
      // Use $fetch to avoid caching issues
      const response = await $fetch('/api/auth/me', {
        credentials: 'include',
      })
      user.value = response.user || null
    } catch {
      user.value = null
    } finally {
      isLoading.value = false
    }
  }

  const login = async (username: string, password: string) => {
    const response = await $fetch('/api/auth/login', {
      method: 'POST',
      body: { username, password },
    })
    user.value = response.user
    return response
  }

  const register = async (username: string, password: string) => {
    const response = await $fetch('/api/auth/register', {
      method: 'POST',
      body: { username, password },
    })
    user.value = response.user
    return response
  }

  const logout = async () => {
    await $fetch('/api/auth/logout', { method: 'POST' })
    user.value = null
    await navigateTo('/login')
  }

  return {
    user,
    isLoading,
    fetchUser,
    login,
    register,
    logout,
  }
}

