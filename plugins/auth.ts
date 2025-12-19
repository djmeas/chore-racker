export default defineNuxtPlugin(async () => {
  const { fetchUser } = useAuth()
  
  // Fetch user on app initialization (runs on both server and client)
  await fetchUser()
})

