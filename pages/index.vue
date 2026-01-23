<script setup lang="ts">
definePageMeta({
  layout: 'default',
})

const { activities, fetchActivities } = useActivities()
const { entries, isLoading: entriesLoading, fetchEntries, createEntry, updateEntry, deleteEntry } = useEntries()

const selectedActivityId = ref<number | null>(null)
const selectedDate = ref(new Date().toISOString().split('T')[0])
const entryValue = ref(1)
const isSubmitting = ref(false)

// Edit modal state
const showEditModal = ref(false)
const editingEntry = ref<any>(null)
const editForm = ref({
  completedDate: '',
  value: 1,
})

// Action menu state
const openMenuId = ref<number | null>(null)
const menuPosition = ref({ top: 0, left: 0 })

const toggleMenu = (entryId: number, event: MouseEvent) => {
  if (openMenuId.value === entryId) {
    openMenuId.value = null
  } else {
    const button = event.currentTarget as HTMLElement
    const rect = button.getBoundingClientRect()
    menuPosition.value = {
      top: rect.bottom + 4,
      left: rect.right - 140, // menu width is 140px
    }
    openMenuId.value = entryId
  }
}

const closeMenu = () => {
  openMenuId.value = null
}

// Get the entry for the open menu
const openMenuEntry = computed(() => {
  if (!openMenuId.value) return null
  return entries.value.find(e => e.id === openMenuId.value)
})

// Close menu when clicking outside
onMounted(() => {
  document.addEventListener('click', (e) => {
    const target = e.target as HTMLElement
    if (!target.closest('.action-menu') && !target.closest('.menu-dropdown')) {
      closeMenu()
    }
  })
})

// Get the selected activity's unit type
const selectedActivity = computed(() => {
  if (!selectedActivityId.value) return null
  return activities.value.find(a => a.id === selectedActivityId.value)
})

const unitLabel = computed(() => {
  if (!selectedActivity.value) return ''
  switch (selectedActivity.value.unitType) {
    case 'minutes': return 'Minutes'
    case 'hours': return 'Hours'
    case 'times': return 'Times'
    default: return 'Value'
  }
})

// Fetch data when component mounts
onMounted(async () => {
  // Always fetch fresh data on mount
  await Promise.all([fetchActivities(), fetchEntries(20)])
})

// Also fetch on page activation (when navigating back to this page)
onActivated(async () => {
  await Promise.all([fetchActivities(), fetchEntries(20)])
})

const handleRecordActivity = async () => {
  if (!selectedActivityId.value) return
  
  isSubmitting.value = true
  try {
    await createEntry(selectedActivityId.value, selectedDate.value, entryValue.value)
    // Reset selection but keep date and reset value
    selectedActivityId.value = null
    entryValue.value = 1
  } catch (error) {
    console.error('Failed to record activity:', error)
  } finally {
    isSubmitting.value = false
  }
}

const handleDeleteEntry = async (id: number) => {
  closeMenu()
  if (confirm('Remove this entry?')) {
    await deleteEntry(id)
  }
}

const openEditModal = (entry: any) => {
  closeMenu()
  editingEntry.value = entry
  editForm.value = {
    completedDate: entry.completedDate,
    value: entry.value || 1,
  }
  showEditModal.value = true
}

const closeEditModal = () => {
  showEditModal.value = false
  editingEntry.value = null
}

const handleEditSubmit = async () => {
  if (!editingEntry.value) return
  
  isSubmitting.value = true
  try {
    await updateEntry(editingEntry.value.id, editForm.value.completedDate, editForm.value.value)
    closeEditModal()
  } catch (error) {
    console.error('Failed to update entry:', error)
  } finally {
    isSubmitting.value = false
  }
}

const getUnitLabel = (unitType: string) => {
  switch (unitType) {
    case 'minutes': return 'Minutes'
    case 'hours': return 'Hours'
    case 'times': return 'Times'
    default: return 'Value'
  }
}

const formatDate = (dateStr: string) => {
  const date = new Date(dateStr + 'T00:00:00')
  const today = new Date()
  const yesterday = new Date(today)
  yesterday.setDate(yesterday.getDate() - 1)
  
  if (dateStr === today.toISOString().split('T')[0]) {
    return 'Today'
  }
  if (dateStr === yesterday.toISOString().split('T')[0]) {
    return 'Yesterday'
  }
  
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })
}
</script>

<template>
  <div class="dashboard">
    <header class="page-header">
      <h1>Dashboard</h1>
      <p class="subtitle">Record and track your completed activities</p>
    </header>
    
    <!-- Quick Add Section -->
    <section class="quick-add">
      <h2>Record an Activity</h2>
      
      <div v-if="activities.length === 0" class="no-activities">
        <p>You haven't created any activities yet.</p>
        <NuxtLink to="/activities" class="create-link">Create your first activity →</NuxtLink>
      </div>
      
      <form v-else @submit.prevent="handleRecordActivity" class="add-form">
        <div class="form-row">
          <div class="form-group activity-select">
            <label for="activity">Activity</label>
            <select id="activity" v-model="selectedActivityId" :disabled="isSubmitting">
              <option :value="null" disabled>Select an activity</option>
              <option v-for="activity in activities" :key="activity.id" :value="activity.id">
                {{ activity.name }}
              </option>
            </select>
          </div>
          
          <div v-if="selectedActivity" class="form-group value-input">
            <label for="value">{{ unitLabel }}</label>
            <input
              id="value"
              type="number"
              v-model.number="entryValue"
              min="1"
              :disabled="isSubmitting"
            />
          </div>
          
          <div class="form-group date-picker">
            <label for="date">Date</label>
            <input
              id="date"
              type="date"
              v-model="selectedDate"
              :max="new Date().toISOString().split('T')[0]"
              :disabled="isSubmitting"
            />
          </div>
          
          <button type="submit" class="record-btn" :disabled="!selectedActivityId || isSubmitting">
            <span v-if="isSubmitting" class="spinner"></span>
            Record
          </button>
        </div>
      </form>
    </section>
    
    <!-- Recent Entries -->
    <section class="recent-entries">
      <h2>Recent Activity</h2>
      
      <div v-if="entriesLoading" class="loading-state">
        <div class="spinner"></div>
        <p>Loading entries...</p>
      </div>
      
      <div v-else-if="entries.length === 0" class="empty-state">
        <p>No activities recorded yet. Start tracking!</p>
      </div>
      
      <div v-else class="entries-table">
        <table>
          <thead>
            <tr>
              <th>Activity</th>
              <th>Value</th>
              <th>Reward Points</th>
              <th>Date</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="entry in entries" :key="entry.id" class="entry-row">
              <td>
                <div class="activity-cell">
                  <span class="activity-dot" :style="{ backgroundColor: entry.activityColor }"></span>
                  {{ entry.activityName }}
                </div>
              </td>
              <td class="value-cell">
                {{ entry.value || 1 }} {{ entry.activityUnitType === 'minutes' ? 'min' : entry.activityUnitType === 'hours' ? 'hr' : 'X' }}
              </td>
              <td class="value-cell">
                {{ entry.rewardPointsEarned }}
              </td>
              <td class="date-cell">{{ formatDate(entry.completedDate) }}</td>
              <td class="actions-cell">
                <div class="action-menu">
                  <button @click.stop="toggleMenu(entry.id, $event)" class="menu-btn" title="Actions">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                      <circle cx="12" cy="5" r="2"></circle>
                      <circle cx="12" cy="12" r="2"></circle>
                      <circle cx="12" cy="19" r="2"></circle>
                    </svg>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
    
    <!-- Action Menu Dropdown (Teleported) -->
    <Teleport to="body">
      <Transition name="menu">
        <div
          v-if="openMenuId && openMenuEntry"
          class="menu-dropdown"
          :style="{ top: menuPosition.top + 'px', left: menuPosition.left + 'px' }"
        >
          <button @click="openEditModal(openMenuEntry)" class="menu-item">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
            </svg>
            Edit
          </button>
          <button @click="handleDeleteEntry(openMenuEntry.id)" class="menu-item danger">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            </svg>
            Delete
          </button>
        </div>
      </Transition>
    </Teleport>
    
    <!-- Edit Entry Modal -->
    <Teleport to="body">
      <div v-if="showEditModal" class="modal-overlay" @click.self="closeEditModal">
        <div class="modal">
          <h2>Edit Entry</h2>
          <p class="modal-subtitle">{{ editingEntry?.activityName }}</p>
          
          <form @submit.prevent="handleEditSubmit">
            <div class="form-group">
              <label for="edit-value">{{ getUnitLabel(editingEntry?.activityUnitType) }}</label>
              <input
                id="edit-value"
                type="number"
                v-model.number="editForm.value"
                min="1"
                :disabled="isSubmitting"
              />
            </div>
            
            <div class="form-group">
              <label for="edit-date">Date</label>
              <input
                id="edit-date"
                type="date"
                v-model="editForm.completedDate"
                :max="new Date().toISOString().split('T')[0]"
                :disabled="isSubmitting"
              />
            </div>
            
            <div class="modal-actions">
              <button type="button" @click="closeEditModal" class="cancel-btn" :disabled="isSubmitting">
                Cancel
              </button>
              <button type="submit" class="submit-btn" :disabled="isSubmitting">
                <span v-if="isSubmitting" class="spinner"></span>
                Save Changes
              </button>
            </div>
          </form>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.dashboard {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.page-header h1 {
  font-size: 2rem;
  margin-bottom: 0.25rem;
}

.subtitle {
  color: var(--color-text-muted);
}

.quick-add {
  background: var(--color-bg-card);
  border: 1px solid var(--color-border);
  border-radius: 16px;
  padding: 1.5rem;
}

.quick-add h2 {
  font-size: 1.25rem;
  margin-bottom: 1rem;
}

.no-activities {
  text-align: center;
  padding: 2rem;
  color: var(--color-text-muted);
}

.create-link {
  display: inline-block;
  margin-top: 0.5rem;
  color: var(--color-accent);
  font-weight: 600;
}

.add-form .form-row {
  display: flex;
  gap: 1rem;
  align-items: flex-end;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.form-group label {
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--color-text-muted);
}

.activity-select {
  flex: 2;
}

.value-input {
  flex: 0.75;
}

.value-input input {
  text-align: center;
}

.date-picker {
  flex: 1;
}

.form-group select,
.form-group input {
  padding: 0.75rem 1rem;
  background: var(--color-bg-elevated);
  border: 1px solid var(--color-border);
  border-radius: 8px;
  color: var(--color-text);
  font-size: 1rem;
  font-family: inherit;
}

.form-group select:focus,
.form-group input:focus {
  outline: none;
  border-color: var(--color-accent);
}

.record-btn {
  padding: 0.75rem 1.5rem;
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
  gap: 0.5rem;
  white-space: nowrap;
}

.record-btn:hover:not(:disabled) {
  background: var(--color-accent-dim);
}

.record-btn:disabled {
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

.recent-entries {
  background: var(--color-bg-card);
  border: 1px solid var(--color-border);
  border-radius: 16px;
  padding: 1.5rem;
}

.recent-entries h2 {
  font-size: 1.25rem;
  margin-bottom: 1rem;
}

.empty-state {
  text-align: center;
  padding: 2rem;
  color: var(--color-text-muted);
}

.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem 2rem;
  gap: 1rem;
  color: var(--color-text-muted);
}

.loading-state .spinner {
  width: 32px;
  height: 32px;
  border: 3px solid var(--color-border);
  border-top-color: var(--color-accent);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.entries-table {
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
}

th {
  text-align: left;
  padding: 0.75rem 1rem;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--color-text-muted);
  border-bottom: 1px solid var(--color-border);
}

td {
  padding: 1rem;
  border-bottom: 1px solid var(--color-border);
}

.entry-row:last-child td {
  border-bottom: none;
}

.activity-cell {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-weight: 500;
}

.activity-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  flex-shrink: 0;
}

.value-cell {
  color: var(--color-accent);
  font-weight: 600;
  font-family: var(--font-display);
}

.date-cell {
  color: var(--color-text-muted);
}

.actions-cell {
  width: 50px;
  text-align: right;
}

.action-menu {
  position: relative;
  display: inline-block;
}

.menu-btn {
  width: 32px;
  height: 32px;
  background: transparent;
  border: 1px solid transparent;
  border-radius: 6px;
  color: var(--color-text-muted);
  cursor: pointer;
  transition: all 0.2s;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.menu-btn:hover {
  background: var(--color-bg-elevated);
  color: var(--color-text);
}

.menu-dropdown {
  position: fixed;
  min-width: 140px;
  background: var(--color-bg-card);
  border: 1px solid var(--color-border);
  border-radius: 10px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
  overflow: hidden;
  z-index: 1000;
}

.menu-item {
  display: flex;
  align-items: center;
  gap: 0.625rem;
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
  max-width: 400px;
}

.modal h2 {
  font-size: 1.5rem;
  margin-bottom: 0.25rem;
}

.modal-subtitle {
  color: var(--color-text-muted);
  margin-bottom: 1.5rem;
}

.modal .form-group {
  margin-bottom: 1.25rem;
}

.modal .form-group label {
  display: block;
  margin-bottom: 0.5rem;
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--color-text-muted);
}

.modal .form-group input {
  width: 100%;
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

.cancel-btn:hover:not(:disabled) {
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

.submit-btn:disabled,
.cancel-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

@media (max-width: 640px) {
  .add-form .form-row {
    flex-direction: column;
    align-items: stretch;
  }
  
  .record-btn {
    justify-content: center;
  }
}
</style>

