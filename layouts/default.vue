<script setup lang="ts">
const { user, logout, isLoading } = useAuth()

const showUserMenu = ref(false)

const toggleUserMenu = () => {
  showUserMenu.value = !showUserMenu.value
}

const handleLogout = async () => {
  showUserMenu.value = false
  await logout()
}

// Close menu when clicking outside
const userMenuRef = ref<HTMLElement | null>(null)
onMounted(() => {
  document.addEventListener('click', (e) => {
    if (userMenuRef.value && !userMenuRef.value.contains(e.target as Node)) {
      showUserMenu.value = false
    }
  })
})
</script>

<template>
  <div class="app-layout">
    <header class="app-header">
      <div class="header-content">
        <!-- Logo -->
        <NuxtLink to="/" class="logo">
          <div class="logo-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
          </div>
          <span class="logo-text">Tariguro</span>
        </NuxtLink>
        
        <!-- Navigation -->
        <nav class="nav-links">
          <NuxtLink to="/" class="nav-link">
            <svg class="nav-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="3" y="3" width="7" height="9"></rect>
              <rect x="14" y="3" width="7" height="5"></rect>
              <rect x="14" y="12" width="7" height="9"></rect>
              <rect x="3" y="16" width="7" height="5"></rect>
            </svg>
            <span>Dashboard</span>
          </NuxtLink>
          <NuxtLink to="/activities" class="nav-link">
            <svg class="nav-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="8" y1="6" x2="21" y2="6"></line>
              <line x1="8" y1="12" x2="21" y2="12"></line>
              <line x1="8" y1="18" x2="21" y2="18"></line>
              <line x1="3" y1="6" x2="3.01" y2="6"></line>
              <line x1="3" y1="12" x2="3.01" y2="12"></line>
              <line x1="3" y1="18" x2="3.01" y2="18"></line>
            </svg>
            <span>Activities</span>
          </NuxtLink>
          <NuxtLink to="/stats" class="nav-link">
            <svg class="nav-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="18" y1="20" x2="18" y2="10"></line>
              <line x1="12" y1="20" x2="12" y2="4"></line>
              <line x1="6" y1="20" x2="6" y2="14"></line>
            </svg>
            <span>Statistics</span>
          </NuxtLink>
          <NuxtLink to="/rewards" class="nav-link">
            <svg class="nav-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
            </svg>
            <span>Rewards</span>
          </NuxtLink>
        </nav>
        
        <!-- User Menu -->
        <div v-if="!isLoading && user" ref="userMenuRef" class="user-menu">
          <button @click="toggleUserMenu" class="user-button">
            <div class="user-avatar">
              {{ user.username.charAt(0).toUpperCase() }}
            </div>
            <span class="user-name">{{ user.username }}</span>
            <svg class="chevron" :class="{ open: showUserMenu }" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="6 9 12 15 18 9"></polyline>
            </svg>
          </button>
          
          <Transition name="dropdown">
            <div v-if="showUserMenu" class="dropdown-menu">
              <div class="dropdown-header">
                <span class="dropdown-label">Signed in as</span>
                <span class="dropdown-username">{{ user.username }}</span>
              </div>
              <div class="dropdown-divider"></div>
              <button @click="handleLogout" class="dropdown-item danger">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                  <polyline points="16 17 21 12 16 7"></polyline>
                  <line x1="21" y1="12" x2="9" y2="12"></line>
                </svg>
                Sign Out
              </button>
            </div>
          </Transition>
        </div>
        
        <!-- Loading state -->
        <div v-else-if="isLoading" class="user-loading">
          <div class="loading-spinner"></div>
        </div>
      </div>
    </header>
    
    <main class="app-main">
      <slot />
    </main>
    
    <footer class="app-footer">
      <p>Tariguro &copy; {{ new Date().getFullYear() }}</p>
    </footer>
  </div>
</template>

<style scoped>
.app-layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.app-header {
  position: sticky;
  top: 0;
  z-index: 100;
  background: linear-gradient(180deg, rgba(10, 10, 15, 0.98) 0%, rgba(10, 10, 15, 0.95) 100%);
  backdrop-filter: blur(20px);
  border-bottom: 1px solid var(--color-border);
}

.header-content {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0.875rem var(--spacing-page);
  display: flex;
  align-items: center;
  gap: 2rem;
}

/* Logo */
.logo {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-family: var(--font-display);
  font-size: 1.25rem;
  font-weight: 800;
  color: var(--color-text);
  text-decoration: none;
  transition: opacity 0.2s;
}

.logo:hover {
  opacity: 0.8;
}

.logo-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  background: var(--color-accent);
  color: var(--color-bg);
  border-radius: 10px;
  box-shadow: 0 2px 8px rgba(0, 255, 136, 0.3);
}

.logo-text {
  letter-spacing: -0.02em;
}

/* Navigation */
.nav-links {
  display: flex;
  gap: 0.25rem;
  flex: 1;
  margin-left: 1rem;
}

.nav-link {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.625rem 1rem;
  border-radius: 8px;
  color: var(--color-text-muted);
  font-weight: 500;
  font-size: 0.9rem;
  transition: all 0.2s;
  text-decoration: none;
}

.nav-link:hover {
  color: var(--color-text);
  background: var(--color-bg-card);
}

.nav-link.router-link-exact-active {
  color: var(--color-accent);
  background: var(--color-accent-bg);
}

.nav-icon {
  flex-shrink: 0;
  opacity: 0.7;
}

.nav-link.router-link-exact-active .nav-icon {
  opacity: 1;
}

/* User Menu */
.user-menu {
  position: relative;
}

.user-button {
  display: flex;
  align-items: center;
  gap: 0.625rem;
  padding: 0.375rem 0.75rem 0.375rem 0.375rem;
  background: var(--color-bg-card);
  border: 1px solid var(--color-border);
  border-radius: 100px;
  color: var(--color-text);
  cursor: pointer;
  transition: all 0.2s;
}

.user-button:hover {
  border-color: var(--color-border-hover);
  background: var(--color-bg-elevated);
}

.user-avatar {
  width: 32px;
  height: 32px;
  background: linear-gradient(135deg, var(--color-accent) 0%, var(--color-accent-dim) 100%);
  color: var(--color-bg);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 0.875rem;
}

.user-name {
  font-weight: 500;
  font-size: 0.875rem;
}

.chevron {
  color: var(--color-text-muted);
  transition: transform 0.2s;
}

.chevron.open {
  transform: rotate(180deg);
}

/* Dropdown Menu */
.dropdown-menu {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  width: 220px;
  background: var(--color-bg-card);
  border: 1px solid var(--color-border);
  border-radius: 12px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5);
  overflow: hidden;
}

.dropdown-header {
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.dropdown-label {
  font-size: 0.75rem;
  color: var(--color-text-muted);
}

.dropdown-username {
  font-weight: 600;
  color: var(--color-text);
}

.dropdown-divider {
  height: 1px;
  background: var(--color-border);
}

.dropdown-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  width: 100%;
  padding: 0.875rem 1rem;
  background: none;
  border: none;
  color: var(--color-text-muted);
  font-size: 0.875rem;
  font-family: inherit;
  cursor: pointer;
  transition: all 0.15s;
  text-align: left;
}

.dropdown-item:hover {
  background: var(--color-bg-elevated);
  color: var(--color-text);
}

.dropdown-item.danger:hover {
  background: rgba(255, 68, 102, 0.1);
  color: var(--color-danger);
}

/* Dropdown animation */
.dropdown-enter-active,
.dropdown-leave-active {
  transition: all 0.15s ease;
}

.dropdown-enter-from,
.dropdown-leave-to {
  opacity: 0;
  transform: translateY(-8px) scale(0.95);
}

/* User Loading */
.user-loading {
  padding: 0.5rem;
}

.loading-spinner {
  width: 24px;
  height: 24px;
  border: 2px solid var(--color-border);
  border-top-color: var(--color-accent);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* Main Content */
.app-main {
  flex: 1;
  max-width: 1400px;
  margin: 0 auto;
  padding: 2rem var(--spacing-page);
  width: 100%;
}

/* Footer */
.app-footer {
  padding: 1.5rem var(--spacing-page);
  text-align: center;
  color: var(--color-text-dim);
  font-size: 0.8rem;
  border-top: 1px solid var(--color-border);
}

/* Mobile Responsive */
@media (max-width: 768px) {
  .header-content {
    padding: 0.75rem var(--spacing-page-mobile);
    gap: 1rem;
  }
  
  .logo-text {
    display: none;
  }
  
  .nav-links {
    margin-left: 0;
    gap: 0;
  }
  
  .nav-link {
    padding: 0.5rem 0.75rem;
  }
  
  .nav-link span {
    display: none;
  }
  
  .nav-icon {
    opacity: 1;
  }
  
  .user-name {
    display: none;
  }
  
  .user-button {
    padding: 0.25rem;
    border-radius: 50%;
  }
  
  .chevron {
    display: none;
  }
  
  .app-main {
    padding: 1.5rem var(--spacing-page-mobile);
  }
  
  .dropdown-menu {
    right: -0.5rem;
  }
}
</style>
