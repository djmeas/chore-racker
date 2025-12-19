export default defineNuxtRouteMiddleware((to) => {
  const { user, isLoading } = useAuth()
  
  // Skip if still loading
  if (isLoading.value) return
  
  // If going to login page and already logged in, redirect to home
  if (to.path === '/login' && user.value) {
    return navigateTo('/')
  }
  
  // If going to protected route and not logged in, redirect to login
  if (to.path !== '/login' && !user.value) {
    return navigateTo('/login')
  }
})

