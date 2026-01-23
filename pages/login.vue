<script setup lang="ts">
definePageMeta({
  layout: false,
})

const { login, register } = useAuth()

const isRegister = ref(false)
const username = ref('')
const password = ref('')
const confirmPassword = ref('')
const error = ref('')
const isLoading = ref(false)

const handleSubmit = async () => {
  error.value = ''
  
  if (!username.value || !password.value) {
    error.value = 'Please fill in all fields'
    return
  }
  
  if (isRegister.value && password.value !== confirmPassword.value) {
    error.value = 'Passwords do not match'
    return
  }
  
  isLoading.value = true
  
  try {
    if (isRegister.value) {
      await register(username.value, password.value)
    } else {
      await login(username.value, password.value)
    }
    await navigateTo('/')
  } catch (e: any) {
    error.value = e.data?.statusMessage || e.message || 'An error occurred'
  } finally {
    isLoading.value = false
  }
}

const toggleMode = () => {
  isRegister.value = !isRegister.value
  error.value = ''
}
</script>

<template>
  <div class="login-page">
    <div class="login-container">
      <div class="login-header">
        <div class="logo">
          <span class="logo-icon">✓</span>
          <span class="logo-text">Tariguro</span>
        </div>
        <p class="tagline">Track your activities, own your routine</p>
      </div>
      
      <form @submit.prevent="handleSubmit" class="login-form">
        <h2 class="form-title">{{ isRegister ? 'Create Account' : 'Welcome Back' }}</h2>
        
        <div v-if="error" class="error-message">
          {{ error }}
        </div>
        
        <div class="form-group">
          <label for="username">Username</label>
          <input
            id="username"
            v-model="username"
            type="text"
            placeholder="Enter username"
            autocomplete="username"
            :disabled="isLoading"
          />
        </div>
        
        <div class="form-group">
          <label for="password">Password</label>
          <input
            id="password"
            v-model="password"
            type="password"
            placeholder="Enter password"
            autocomplete="current-password"
            :disabled="isLoading"
          />
        </div>
        
        <div v-if="isRegister" class="form-group">
          <label for="confirmPassword">Confirm Password</label>
          <input
            id="confirmPassword"
            v-model="confirmPassword"
            type="password"
            placeholder="Confirm password"
            autocomplete="new-password"
            :disabled="isLoading"
          />
        </div>
        
        <button type="submit" class="submit-btn" :disabled="isLoading">
          <span v-if="isLoading" class="spinner"></span>
          {{ isRegister ? 'Create Account' : 'Sign In' }}
        </button>
        
        <p class="toggle-mode">
          {{ isRegister ? 'Already have an account?' : "Don't have an account?" }}
          <button type="button" @click="toggleMode" class="toggle-btn">
            {{ isRegister ? 'Sign In' : 'Create one' }}
          </button>
        </p>
      </form>
    </div>
    
    <div class="decorative-bg">
      <div class="grid-pattern"></div>
    </div>
  </div>
</template>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--spacing-page);
  position: relative;
  overflow: hidden;
}

@media (max-width: 768px) {
  .login-page {
    padding: var(--spacing-page-mobile);
  }
}

.decorative-bg {
  position: absolute;
  inset: 0;
  z-index: 0;
  opacity: 0.4;
}

.grid-pattern {
  width: 100%;
  height: 100%;
  background-image: 
    linear-gradient(rgba(0, 255, 136, 0.03) 1px, transparent 1px),
    linear-gradient(90deg, rgba(0, 255, 136, 0.03) 1px, transparent 1px);
  background-size: 60px 60px;
  mask-image: radial-gradient(ellipse at center, black 30%, transparent 70%);
}

.login-container {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 420px;
}

.login-header {
  text-align: center;
  margin-bottom: 2rem;
}

.logo {
  display: inline-flex;
  align-items: center;
  gap: 0.75rem;
  font-family: var(--font-display);
  font-size: 2rem;
  font-weight: 800;
  margin-bottom: 0.5rem;
}

.logo-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  background: var(--color-accent);
  color: var(--color-bg);
  border-radius: 12px;
  font-size: 1.5rem;
}

.tagline {
  color: var(--color-text-muted);
  font-size: 1rem;
}

.login-form {
  background: var(--color-bg-card);
  border: 1px solid var(--color-border);
  border-radius: 16px;
  padding: 2rem;
}

.form-title {
  font-size: 1.5rem;
  margin-bottom: 1.5rem;
  text-align: center;
}

.error-message {
  background: rgba(255, 68, 102, 0.1);
  border: 1px solid var(--color-danger);
  color: var(--color-danger);
  padding: 0.75rem 1rem;
  border-radius: 8px;
  margin-bottom: 1rem;
  font-size: 0.875rem;
}

.form-group {
  margin-bottom: 1.25rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
  color: var(--color-text-muted);
  font-size: 0.875rem;
}

.form-group input {
  width: 100%;
  padding: 0.875rem 1rem;
  background: var(--color-bg-elevated);
  border: 1px solid var(--color-border);
  border-radius: 8px;
  color: var(--color-text);
  font-size: 1rem;
  font-family: inherit;
  transition: all 0.2s;
}

.form-group input:focus {
  outline: none;
  border-color: var(--color-accent);
  box-shadow: 0 0 0 3px var(--color-accent-bg);
}

.form-group input::placeholder {
  color: var(--color-text-dim);
}

.submit-btn {
  width: 100%;
  padding: 1rem;
  background: var(--color-accent);
  border: none;
  border-radius: 8px;
  color: var(--color-bg);
  font-size: 1rem;
  font-weight: 600;
  font-family: var(--font-display);
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.submit-btn:hover:not(:disabled) {
  background: var(--color-accent-dim);
  transform: translateY(-1px);
}

.submit-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.spinner {
  width: 18px;
  height: 18px;
  border: 2px solid transparent;
  border-top-color: currentColor;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.toggle-mode {
  margin-top: 1.5rem;
  text-align: center;
  color: var(--color-text-muted);
  font-size: 0.875rem;
}

.toggle-btn {
  background: none;
  border: none;
  color: var(--color-accent);
  font-weight: 600;
  cursor: pointer;
  font-family: inherit;
  font-size: inherit;
}

.toggle-btn:hover {
  text-decoration: underline;
}
</style>

