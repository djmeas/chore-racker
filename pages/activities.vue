<script setup lang="ts">
definePageMeta({
  layout: 'default',
})

const { activities, fetchActivities, createActivity, updateActivity, deleteActivity } = useActivities()

const showModal = ref(false)
const editingActivity = ref<any>(null)
const form = ref({
  name: '',
  description: '',
  color: '#6366f1',
  unitType: 'times',
  rewardPointsPerMinute: null as number | null,
  rewardPointsPerHour: null as number | null,
  rewardPointsPerTimes: null as number | null,
})
const isSubmitting = ref(false)

const colors = [
  '#6366f1', '#8b5cf6', '#ec4899', '#f43f5e', '#f97316',
  '#eab308', '#22c55e', '#14b8a6', '#06b6d4', '#3b82f6',
]

const unitTypes = [
  { value: 'times', label: 'Times' },
  { value: 'minutes', label: 'Minutes' },
  { value: 'hours', label: 'Hours' },
]

// Computed property to determine which reward points field to show
const rewardPointsField = computed(() => {
  switch (form.value.unitType) {
    case 'minutes': return 'rewardPointsPerMinute'
    case 'hours': return 'rewardPointsPerHour'
    case 'times': return 'rewardPointsPerTimes'
    default: return null
  }
})

const unitLabel = computed(() => {
  const unit = unitTypes.find(u => u.value === form.value.unitType)
  return unit ? unit.label : 'Unit'
})

onMounted(async () => {
  await fetchActivities()
})

const openCreateModal = () => {
  editingActivity.value = null
  form.value = {
    name: '',
    description: '',
    color: '#6366f1',
    unitType: 'times',
    rewardPointsPerMinute: null,
    rewardPointsPerHour: null,
    rewardPointsPerTimes: null,
  }
  showModal.value = true
}

const openEditModal = (activity: any) => {
  editingActivity.value = activity
  form.value = {
    name: activity.name,
    description: activity.description || '',
    color: activity.color || '#6366f1',
    unitType: activity.unitType || 'times',
    rewardPointsPerMinute: activity.rewardPointsPerMinute ?? null,
    rewardPointsPerHour: activity.rewardPointsPerHour ?? null,
    rewardPointsPerTimes: activity.rewardPointsPerTimes ?? null,
  }
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
  editingActivity.value = null
}

const handleSubmit = async () => {
  if (!form.value.name.trim()) return
  
  isSubmitting.value = true
  try {
    if (editingActivity.value) {
      await updateActivity(
        editingActivity.value.id,
        form.value.name,
        form.value.description,
        form.value.color,
        form.value.unitType,
        form.value.rewardPointsPerMinute,
        form.value.rewardPointsPerHour,
        form.value.rewardPointsPerTimes
      )
    } else {
      await createActivity(
        form.value.name,
        form.value.description,
        form.value.color,
        form.value.unitType,
        form.value.rewardPointsPerMinute,
        form.value.rewardPointsPerHour,
        form.value.rewardPointsPerTimes
      )
    }
    closeModal()
  } catch (error) {
    console.error('Failed to save activity:', error)
  } finally {
    isSubmitting.value = false
  }
}

const handleDelete = async (id: number) => {
  if (confirm('Delete this activity? All entries for this activity will also be deleted.')) {
    await deleteActivity(id)
  }
}
</script>

<template>
  <div class="activities-page">
    <header class="page-header">
      <div>
        <h1>Activities</h1>
        <p class="subtitle">Manage your list of activities</p>
      </div>
      <button @click="openCreateModal" class="add-btn">
        <span class="icon">+</span>
        Add Activity
      </button>
    </header>
    
    <div v-if="activities.length === 0" class="empty-state">
      <div class="empty-icon">📋</div>
      <h3>No activities yet</h3>
      <p>Create your first activity to start tracking</p>
      <button @click="openCreateModal" class="create-first-btn">Create Activity</button>
    </div>
    
    <div v-else class="activities-grid">
      <div v-for="activity in activities" :key="activity.id" class="activity-card">
        <div class="activity-header">
          <span class="activity-color" :style="{ backgroundColor: activity.color }"></span>
          <h3 class="activity-name">{{ activity.name }}</h3>
        </div>
        <p v-if="activity.description" class="activity-description">{{ activity.description }}</p>
        <div class="activity-actions">
          <button @click="openEditModal(activity)" class="edit-btn">Edit</button>
          <button @click="handleDelete(activity.id)" class="delete-btn">Delete</button>
        </div>
      </div>
    </div>
    
    <!-- Modal -->
    <Teleport to="body">
      <div v-if="showModal" class="modal-overlay" @click.self="closeModal">
        <div class="modal">
          <h2>{{ editingActivity ? 'Edit Activity' : 'New Activity' }}</h2>
          
          <form @submit.prevent="handleSubmit">
            <div class="form-group">
              <label for="name">Name *</label>
              <input
                id="name"
                v-model="form.name"
                type="text"
                placeholder="e.g., Morning run"
                :disabled="isSubmitting"
              />
            </div>
            
            <div class="form-group">
              <label for="description">Description</label>
              <textarea
                id="description"
                v-model="form.description"
                placeholder="Optional notes..."
                rows="3"
                :disabled="isSubmitting"
              ></textarea>
            </div>
            
            <div class="form-group">
              <label for="unitType">Unit Type</label>
              <select
                id="unitType"
                v-model="form.unitType"
                :disabled="isSubmitting"
              >
                <option v-for="unit in unitTypes" :key="unit.value" :value="unit.value">
                  {{ unit.label }}
                </option>
              </select>
            </div>
            
            <div v-if="rewardPointsField" class="form-group">
              <label :for="rewardPointsField">
                Reward Points Earned Per {{ unitLabel }}
              </label>
              <input
                :id="rewardPointsField"
                v-model.number="form[rewardPointsField]"
                type="number"
                min="0"
                step="1"
                placeholder="e.g., 10"
                :disabled="isSubmitting"
              />
              <p class="form-hint">Points earned when completing this activity</p>
            </div>
            
            <div class="form-group">
              <label>Color</label>
              <div class="color-picker">
                <button
                  v-for="color in colors"
                  :key="color"
                  type="button"
                  class="color-option"
                  :class="{ active: form.color === color }"
                  :style="{ backgroundColor: color }"
                  @click="form.color = color"
                ></button>
              </div>
            </div>
            
            <div class="modal-actions">
              <button type="button" @click="closeModal" class="cancel-btn" :disabled="isSubmitting">
                Cancel
              </button>
              <button type="submit" class="submit-btn" :disabled="!form.name.trim() || isSubmitting">
                <span v-if="isSubmitting" class="spinner"></span>
                {{ editingActivity ? 'Save Changes' : 'Create Activity' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.activities-page {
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

.activities-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 1rem;
}

.activity-card {
  background: var(--color-bg-card);
  border: 1px solid var(--color-border);
  border-radius: 12px;
  padding: 1.25rem;
  transition: border-color 0.2s;
}

.activity-card:hover {
  border-color: var(--color-border-hover);
}

.activity-header {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 0.5rem;
}

.activity-color {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  flex-shrink: 0;
}

.activity-name {
  font-size: 1.1rem;
  font-weight: 600;
}

.activity-description {
  color: var(--color-text-muted);
  font-size: 0.875rem;
  margin-bottom: 1rem;
  line-height: 1.5;
}

.activity-actions {
  display: flex;
  gap: 0.5rem;
  margin-top: auto;
  padding-top: 1rem;
  border-top: 1px solid var(--color-border);
}

.edit-btn,
.delete-btn {
  padding: 0.5rem 1rem;
  background: transparent;
  border: 1px solid var(--color-border);
  border-radius: 6px;
  font-size: 0.8rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.edit-btn {
  color: var(--color-text-muted);
}

.edit-btn:hover {
  border-color: var(--color-accent);
  color: var(--color-accent);
}

.delete-btn {
  color: var(--color-text-muted);
}

.delete-btn:hover {
  border-color: var(--color-danger);
  color: var(--color-danger);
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
.form-group textarea,
.form-group select {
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

.form-group select {
  cursor: pointer;
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%238888aa' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 1rem center;
  padding-right: 2.5rem;
}

.form-group input:focus,
.form-group textarea:focus,
.form-group select:focus {
  outline: none;
  border-color: var(--color-accent);
}

.form-hint {
  margin-top: 0.375rem;
  font-size: 0.75rem;
  color: var(--color-text-muted);
}

.color-picker {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.color-option {
  width: 32px;
  height: 32px;
  border: 2px solid transparent;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
}

.color-option:hover {
  transform: scale(1.1);
}

.color-option.active {
  border-color: white;
  box-shadow: 0 0 0 2px var(--color-bg), 0 0 0 4px currentColor;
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
</style>
