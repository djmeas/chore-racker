<script setup lang="ts">
definePageMeta({
  layout: 'default',
})

const { rewards, archivedRewards, redemptions, totalPoints, fetchRewards, fetchBalance, fetchRedemptions, createReward, updateReward, deleteReward, archiveReward, unarchiveReward, redeemReward, isRedeeming } = useRewards()

const activeTab = ref<'active' | 'archived'>('active')
const showModal = ref(false)
const editingReward = ref<any>(null)
const form = ref({
  name: '',
  description: '',
  rewardPointsRequired: 1,
})
const isSubmitting = ref(false)

// Action menu state
const openMenuId = ref<number | null>(null)
const menuPosition = ref({ top: 0, left: 0 })

onMounted(async () => {
  await Promise.all([fetchBalance(), fetchRewards(false), fetchRewards(true), fetchRedemptions()])
  
  // Close menu when clicking outside
  document.addEventListener('click', (e) => {
    const target = e.target as HTMLElement
    if (!target.closest('.action-menu') && !target.closest('.menu-dropdown')) {
      closeMenu()
    }
  })
})

// Watch for tab changes and fetch appropriate rewards
watch(activeTab, async (newTab) => {
  await fetchRewards(newTab === 'archived')
})

const toggleMenu = (rewardId: number, event: MouseEvent) => {
  if (openMenuId.value === rewardId) {
    openMenuId.value = null
  } else {
    const button = event.currentTarget as HTMLElement
    const rect = button.getBoundingClientRect()
    menuPosition.value = {
      top: rect.bottom + 4,
      left: rect.right - 140, // menu width is 140px
    }
    openMenuId.value = rewardId
  }
}

const closeMenu = () => {
  openMenuId.value = null
}

const openMenuReward = computed(() => {
  if (!openMenuId.value) return null
  return activeTab.value === 'active' 
    ? rewards.value.find(r => r.id === openMenuId.value)
    : archivedRewards.value.find(r => r.id === openMenuId.value)
})

const currentRewards = computed(() => {
  return activeTab.value === 'active' ? rewards.value : archivedRewards.value
})

const openCreateModal = () => {
  editingReward.value = null
  form.value = {
    name: '',
    description: '',
    rewardPointsRequired: 1,
  }
  showModal.value = true
}

const openEditModal = (reward: any) => {
  closeMenu()
  editingReward.value = reward
  form.value = {
    name: reward.name,
    description: reward.description || '',
    rewardPointsRequired: reward.rewardPointsRequired,
  }
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
  editingReward.value = null
}

const handleSubmit = async () => {
  if (!form.value.name.trim()) return
  if (form.value.rewardPointsRequired < 1) return
  
  isSubmitting.value = true
  try {
    if (editingReward.value) {
      await updateReward(
        editingReward.value.id,
        form.value.name,
        form.value.description || undefined,
        form.value.rewardPointsRequired
      )
    } else {
      await createReward(
        form.value.name,
        form.value.description || undefined,
        form.value.rewardPointsRequired
      )
    }
    closeModal()
  } catch (error) {
    console.error('Failed to save reward:', error)
  } finally {
    isSubmitting.value = false
  }
}

const handleArchive = async (rewardId: number) => {
  closeMenu()
  if (confirm('Archive this reward? It will be moved to the Archived tab.')) {
    try {
      await archiveReward(rewardId)
    } catch (error) {
      console.error('Failed to archive reward:', error)
      alert('Failed to archive reward. Please try again.')
    }
  }
}

const handleUnarchive = async (rewardId: number) => {
  closeMenu()
  try {
    await unarchiveReward(rewardId)
  } catch (error) {
    console.error('Failed to unarchive reward:', error)
    alert('Failed to unarchive reward. Please try again.')
  }
}

const handleRedeem = async (reward: any) => {
  if (!confirm(`Redeem "${reward.name}" for ${reward.rewardPointsRequired.toLocaleString()} points?`)) {
    return
  }
  
  try {
    await redeemReward(reward.id)
    // Refresh redemptions list
    await fetchRedemptions()
  } catch (error: any) {
    alert(error?.data?.message || 'Failed to redeem reward. Please try again.')
  }
}

const canRedeem = (reward: any) => {
  return totalPoints.value >= reward.rewardPointsRequired
}

const formatDate = (dateString: string) => {
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
}
</script>

<template>
  <div class="rewards-page">
    <header class="page-header">
      <div>
        <h1>Rewards</h1>
        <p class="subtitle">Goals to work toward with your earned points</p>
      </div>
      <button @click="openCreateModal" class="add-btn">
        <span class="icon">+</span>
        Add Reward
      </button>
    </header>

    <!-- Total Points Card -->
    <div class="points-card">
      <div class="points-content">
        <div class="points-label">Total Available Points</div>
        <div class="points-value">{{ totalPoints.toLocaleString() }}</div>
        <div class="points-hint">Earned from completing activities</div>
      </div>
    </div>
    
    <!-- Tabs -->
    <div class="tabs">
      <button 
        @click="activeTab = 'active'" 
        class="tab-btn"
        :class="{ active: activeTab === 'active' }"
      >
        Active Rewards
        <span class="tab-count" v-if="rewards.length > 0">({{ rewards.length }})</span>
      </button>
      <button 
        @click="activeTab = 'archived'" 
        class="tab-btn"
        :class="{ active: activeTab === 'archived' }"
      >
        Archived Rewards
        <span class="tab-count" v-if="archivedRewards.length > 0">({{ archivedRewards.length }})</span>
      </button>
    </div>

    <div v-if="currentRewards.length === 0" class="empty-state">
      <div class="empty-icon">🎁</div>
      <h3>{{ activeTab === 'active' ? 'No active rewards yet' : 'No archived rewards' }}</h3>
      <p v-if="activeTab === 'active'">Create your first reward to start working toward your goals</p>
      <p v-else>Archived rewards will appear here</p>
      <button v-if="activeTab === 'active'" @click="openCreateModal" class="create-first-btn">Create Reward</button>
    </div>
    
    <div v-else class="rewards-grid">
      <div v-for="reward in currentRewards" :key="reward.id" class="reward-card">
        <div class="reward-header">
          <h3 class="reward-name">{{ reward.name }}</h3>
          <div class="action-menu">
            <button @click.stop="toggleMenu(reward.id, $event)" class="menu-btn" title="Actions">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <circle cx="12" cy="5" r="2"></circle>
                <circle cx="12" cy="12" r="2"></circle>
                <circle cx="12" cy="19" r="2"></circle>
              </svg>
            </button>
          </div>
        </div>
        <p v-if="reward.description" class="reward-description">{{ reward.description }}</p>
        <div class="reward-points">
          <span class="points-label-small">Points Required:</span>
          <span class="points-value-small">{{ reward.rewardPointsRequired.toLocaleString() }}</span>
        </div>
        <div class="reward-progress" v-if="totalPoints > 0">
          <div class="progress-bar">
            <div 
              class="progress-fill" 
              :style="{ width: `${Math.min((totalPoints / reward.rewardPointsRequired) * 100, 100)}%` }"
            ></div>
          </div>
          <div class="progress-text">
            {{ Math.min(totalPoints, reward.rewardPointsRequired).toLocaleString() }} / {{ reward.rewardPointsRequired.toLocaleString() }} points
          </div>
        </div>
        <div class="reward-actions" v-if="activeTab === 'active'">
          <button 
            @click="handleRedeem(reward)" 
            class="redeem-btn"
            :class="{ disabled: !canRedeem(reward) }"
            :disabled="!canRedeem(reward) || isRedeeming"
          >
            <span v-if="isRedeeming" class="spinner-small"></span>
            {{ canRedeem(reward) ? 'Redeem' : 'Insufficient Points' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Redemption History -->
    <section v-if="redemptions.length > 0" class="redemption-history">
      <h2>Redemption History</h2>
      <div class="redemptions-list">
        <div v-for="redemption in redemptions" :key="redemption.id" class="redemption-item">
          <div class="redemption-info">
            <div class="redemption-name">{{ redemption.rewardName }}</div>
            <div class="redemption-date">{{ formatDate(redemption.createdAt) }}</div>
          </div>
          <div class="redemption-points">
            -{{ redemption.pointsSpent.toLocaleString() }} points
          </div>
        </div>
      </div>
    </section>
    
    <!-- Action Menu Dropdown (Teleported) -->
    <Teleport to="body">
      <Transition name="menu">
        <div
          v-if="openMenuId && openMenuReward"
          class="menu-dropdown"
          :style="{ top: menuPosition.top + 'px', left: menuPosition.left + 'px' }"
        >
          <button @click="openEditModal(openMenuReward)" class="menu-item" v-if="activeTab === 'active'">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
            </svg>
            Edit
          </button>
          <button 
            @click="activeTab === 'active' ? handleArchive(openMenuReward.id) : handleUnarchive(openMenuReward.id)" 
            class="menu-item"
          >
            <svg v-if="activeTab === 'active'" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            </svg>
            <svg v-else width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M3 3l18 18M9 9v13a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2V9M5 5h14a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z"></path>
              <path d="M9 1v4M15 1v4M1 9h4M19 9h4"></path>
            </svg>
            {{ activeTab === 'active' ? 'Archive' : 'Unarchive' }}
          </button>
        </div>
      </Transition>
    </Teleport>

    <!-- Modal -->
    <Teleport to="body">
      <div v-if="showModal" class="modal-overlay" @click.self="closeModal">
        <div class="modal">
          <h2>{{ editingReward ? 'Edit Reward' : 'New Reward' }}</h2>
          
          <form @submit.prevent="handleSubmit">
            <div class="form-group">
              <label for="name">Name *</label>
              <input
                id="name"
                v-model="form.name"
                type="text"
                placeholder="e.g., A brand new laptop"
                :disabled="isSubmitting"
              />
            </div>
            
            <div class="form-group">
              <label for="description">Description</label>
              <textarea
                id="description"
                v-model="form.description"
                placeholder="Optional details..."
                rows="3"
                :disabled="isSubmitting"
              ></textarea>
            </div>
            
            <div class="form-group">
              <label for="rewardPointsRequired">Reward Points Required *</label>
              <input
                id="rewardPointsRequired"
                v-model.number="form.rewardPointsRequired"
                type="number"
                min="1"
                step="1"
                placeholder="e.g., 500"
                :disabled="isSubmitting"
              />
              <p class="form-hint">Points needed to redeem this reward</p>
            </div>
            
            <div class="modal-actions">
              <button type="button" @click="closeModal" class="cancel-btn" :disabled="isSubmitting">
                Cancel
              </button>
              <button type="submit" class="submit-btn" :disabled="!form.name.trim() || form.rewardPointsRequired < 1 || isSubmitting">
                <span v-if="isSubmitting" class="spinner"></span>
                {{ editingReward ? 'Save Changes' : 'Create Reward' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.rewards-page {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
}

.page-header h1 {
  font-size: 2rem;
  margin-bottom: 0.25rem;
}

.subtitle {
  color: var(--color-text-muted);
}

.add-btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.25rem;
  background: var(--color-accent);
  border: none;
  border-radius: 8px;
  color: var(--color-bg);
  font-size: 0.9rem;
  font-weight: 600;
  font-family: var(--font-display);
  cursor: pointer;
  transition: all 0.2s;
}

.add-btn:hover {
  background: var(--color-accent-dim);
}

.add-btn .icon {
  font-size: 1.25rem;
  line-height: 1;
}

/* Points Card */
.points-card {
  background: linear-gradient(135deg, var(--color-accent) 0%, var(--color-accent-dim) 100%);
  border-radius: 16px;
  padding: 2rem;
  box-shadow: 0 4px 20px rgba(0, 255, 136, 0.2);
}

.points-content {
  text-align: center;
}

.points-label {
  font-size: 0.875rem;
  font-weight: 500;
  color: rgba(10, 10, 15, 0.7);
  margin-bottom: 0.5rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.points-value {
  font-size: 3.5rem;
  font-weight: 800;
  color: var(--color-bg);
  font-family: var(--font-display);
  line-height: 1;
  margin-bottom: 0.5rem;
}

.points-hint {
  font-size: 0.875rem;
  color: rgba(10, 10, 15, 0.6);
}

/* Tabs */
.tabs {
  display: flex;
  gap: 0.5rem;
  border-bottom: 2px solid var(--color-border);
  margin-bottom: 1.5rem;
}

.tab-btn {
  padding: 0.75rem 1.5rem;
  background: transparent;
  border: none;
  border-bottom: 2px solid transparent;
  color: var(--color-text-muted);
  font-weight: 500;
  font-size: 0.9rem;
  cursor: pointer;
  transition: all 0.2s;
  margin-bottom: -2px;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.tab-btn:hover {
  color: var(--color-text);
}

.tab-btn.active {
  color: var(--color-accent);
  border-bottom-color: var(--color-accent);
}

.tab-count {
  font-size: 0.8rem;
  opacity: 0.7;
}

.empty-state {
  text-align: center;
  padding: 4rem 2rem;
  background: var(--color-bg-card);
  border: 1px dashed var(--color-border);
  border-radius: 16px;
}

.empty-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.empty-state h3 {
  font-size: 1.25rem;
  margin-bottom: 0.5rem;
}

.empty-state p {
  color: var(--color-text-muted);
  margin-bottom: 1.5rem;
}

.create-first-btn {
  padding: 0.75rem 1.5rem;
  background: var(--color-accent);
  border: none;
  border-radius: 8px;
  color: var(--color-bg);
  font-weight: 600;
  cursor: pointer;
}

.rewards-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 1rem;
}

.reward-card {
  background: var(--color-bg-card);
  border: 1px solid var(--color-border);
  border-radius: 12px;
  padding: 1.25rem;
  transition: border-color 0.2s;
}

.reward-card:hover {
  border-color: var(--color-border-hover);
}

.reward-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 0.5rem;
  gap: 0.5rem;
}

.reward-name {
  font-size: 1.1rem;
  font-weight: 600;
  flex: 1;
}

.action-menu {
  position: relative;
}

.menu-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  background: transparent;
  border: none;
  border-radius: 6px;
  color: var(--color-text-muted);
  cursor: pointer;
  transition: all 0.2s;
  flex-shrink: 0;
}

.menu-btn:hover {
  background: var(--color-bg-elevated);
  color: var(--color-text);
}

.reward-description {
  color: var(--color-text-muted);
  font-size: 0.875rem;
  margin-bottom: 1rem;
  line-height: 1.5;
  min-height: 3em;
}

.reward-points {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 1rem;
  padding-top: 1rem;
  border-top: 1px solid var(--color-border);
}

.points-label-small {
  font-size: 0.8rem;
  color: var(--color-text-muted);
}

.points-value-small {
  font-size: 1.1rem;
  font-weight: 600;
  color: var(--color-accent);
}

.reward-progress {
  margin-top: 1rem;
}

.progress-bar {
  width: 100%;
  height: 8px;
  background: var(--color-bg-elevated);
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 0.5rem;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--color-accent) 0%, var(--color-accent-dim) 100%);
  border-radius: 4px;
  transition: width 0.3s ease;
}

.progress-text {
  font-size: 0.75rem;
  color: var(--color-text-muted);
  text-align: center;
}

.reward-actions {
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid var(--color-border);
}

.redeem-btn {
  width: 100%;
  padding: 0.75rem;
  background: var(--color-accent);
  border: none;
  border-radius: 8px;
  color: var(--color-bg);
  font-weight: 600;
  font-size: 0.9rem;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.redeem-btn:hover:not(:disabled) {
  background: var(--color-accent-dim);
}

.redeem-btn:disabled,
.redeem-btn.disabled {
  opacity: 0.5;
  cursor: not-allowed;
  background: var(--color-bg-elevated);
  color: var(--color-text-muted);
}

.spinner-small {
  width: 14px;
  height: 14px;
  border: 2px solid transparent;
  border-top-color: currentColor;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

/* Redemption History */
.redemption-history {
  margin-top: 3rem;
}

.redemption-history h2 {
  font-size: 1.5rem;
  margin-bottom: 1rem;
}

.redemptions-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.redemption-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  background: var(--color-bg-card);
  border: 1px solid var(--color-border);
  border-radius: 8px;
  transition: border-color 0.2s;
}

.redemption-item:hover {
  border-color: var(--color-border-hover);
}

.redemption-info {
  flex: 1;
}

.redemption-name {
  font-weight: 600;
  margin-bottom: 0.25rem;
}

.redemption-date {
  font-size: 0.875rem;
  color: var(--color-text-muted);
}

.redemption-points {
  font-weight: 600;
  color: var(--color-accent);
  font-size: 1rem;
}

/* Modal */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
  z-index: 1000;
  backdrop-filter: blur(4px);
}

.modal {
  background: var(--color-bg-card);
  border: 1px solid var(--color-border);
  border-radius: 16px;
  padding: 2rem;
  width: 100%;
  max-width: 480px;
  max-height: 90vh;
  overflow-y: auto;
}

.modal h2 {
  font-size: 1.5rem;
  margin-bottom: 1.5rem;
}

.form-group {
  margin-bottom: 1.25rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--color-text-muted);
}

.form-group input,
.form-group textarea {
  width: 100%;
  padding: 0.75rem 1rem;
  background: var(--color-bg-elevated);
  border: 1px solid var(--color-border);
  border-radius: 8px;
  color: var(--color-text);
  font-size: 1rem;
  font-family: inherit;
  resize: vertical;
}

.form-group input:focus,
.form-group textarea:focus {
  outline: none;
  border-color: var(--color-accent);
}

.form-hint {
  margin-top: 0.375rem;
  font-size: 0.75rem;
  color: var(--color-text-muted);
}

.modal-actions {
  display: flex;
  gap: 0.75rem;
  margin-top: 1.5rem;
}

.cancel-btn {
  flex: 1;
  padding: 0.75rem;
  background: transparent;
  border: 1px solid var(--color-border);
  border-radius: 8px;
  color: var(--color-text-muted);
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.cancel-btn:hover {
  border-color: var(--color-text-muted);
}

.submit-btn {
  flex: 1;
  padding: 0.75rem;
  background: var(--color-accent);
  border: none;
  border-radius: 8px;
  color: var(--color-bg);
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.submit-btn:hover:not(:disabled) {
  background: var(--color-accent-dim);
}

.submit-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.spinner {
  width: 16px;
  height: 16px;
  border: 2px solid transparent;
  border-top-color: currentColor;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* Menu Dropdown */
.menu-dropdown {
  position: fixed;
  background: var(--color-bg-card);
  border: 1px solid var(--color-border);
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  z-index: 1000;
  min-width: 140px;
  overflow: hidden;
}

.menu-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  width: 100%;
  padding: 0.75rem 1rem;
  background: none;
  border: none;
  color: var(--color-text-muted);
  font-size: 0.875rem;
  font-family: inherit;
  cursor: pointer;
  transition: all 0.15s;
  text-align: left;
}

.menu-item:hover {
  background: var(--color-bg-elevated);
  color: var(--color-text);
}

.menu-item.danger:hover {
  background: rgba(255, 68, 102, 0.1);
  color: var(--color-danger);
}

/* Menu animation */
.menu-enter-active,
.menu-leave-active {
  transition: all 0.15s ease;
}

.menu-enter-from,
.menu-leave-to {
  opacity: 0;
  transform: translateY(-4px) scale(0.95);
}
</style>
