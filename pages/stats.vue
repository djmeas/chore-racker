<script setup lang="ts">
import { Bar, Doughnut } from 'vue-chartjs'
import {
  Chart as ChartJS,
  Title,
  Tooltip,
  Legend,
  BarElement,
  CategoryScale,
  LinearScale,
  ArcElement,
} from 'chart.js'

ChartJS.register(Title, Tooltip, Legend, BarElement, CategoryScale, LinearScale, ArcElement)

definePageMeta({
  layout: 'default',
})

const selectedDays = ref(30)
const stats = ref<any>(null)
const isLoading = ref(true)

const fetchStats = async () => {
  isLoading.value = true
  try {
    const data = await $fetch(`/api/stats?days=${selectedDays.value}`)
    stats.value = data
  } catch (error) {
    console.error('Failed to fetch stats:', error)
  } finally {
    isLoading.value = false
  }
}

onMounted(() => {
  fetchStats()
})

watch(selectedDays, () => {
  fetchStats()
})

const barChartData = computed(() => {
  if (!stats.value?.dailyStats) return null
  
  // Fill in missing dates
  const endDate = new Date()
  const startDate = new Date()
  startDate.setDate(startDate.getDate() - selectedDays.value)
  
  const dateMap = new Map(stats.value.dailyStats.map((d: any) => [d.date, d.count]))
  const labels: string[] = []
  const data: number[] = []
  
  for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
    const dateStr = d.toISOString().split('T')[0]
    labels.push(d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }))
    data.push(dateMap.get(dateStr) || 0)
  }
  
  return {
    labels,
    datasets: [
      {
        label: 'Activities Completed',
        data,
        backgroundColor: 'rgba(0, 255, 136, 0.6)',
        borderColor: 'rgb(0, 255, 136)',
        borderWidth: 1,
        borderRadius: 4,
      },
    ],
  }
})

const doughnutChartData = computed(() => {
  if (!stats.value?.activityStats?.length) return null
  
  return {
    labels: stats.value.activityStats.map((a: any) => a.activityName),
    datasets: [
      {
        data: stats.value.activityStats.map((a: any) => a.count),
        backgroundColor: stats.value.activityStats.map((a: any) => a.activityColor),
        borderWidth: 0,
      },
    ],
  }
})

const barChartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      display: false,
    },
    tooltip: {
      backgroundColor: '#1a1a24',
      borderColor: '#2a2a3a',
      borderWidth: 1,
      titleColor: '#f0f0f5',
      bodyColor: '#8888aa',
      padding: 12,
      cornerRadius: 8,
    },
  },
  scales: {
    x: {
      grid: {
        display: false,
      },
      ticks: {
        color: '#8888aa',
        maxTicksLimit: 10,
      },
    },
    y: {
      beginAtZero: true,
      grid: {
        color: 'rgba(255, 255, 255, 0.05)',
      },
      ticks: {
        color: '#8888aa',
        stepSize: 1,
      },
    },
  },
}

const doughnutChartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: 'bottom' as const,
      labels: {
        color: '#f0f0f5',
        padding: 16,
        usePointStyle: true,
        pointStyle: 'circle',
      },
    },
    tooltip: {
      backgroundColor: '#1a1a24',
      borderColor: '#2a2a3a',
      borderWidth: 1,
      titleColor: '#f0f0f5',
      bodyColor: '#8888aa',
      padding: 12,
      cornerRadius: 8,
    },
  },
  cutout: '65%',
}
</script>

<template>
  <div class="stats-page">
    <header class="page-header">
      <div>
        <h1>Statistics</h1>
        <p class="subtitle">View your activity completion patterns</p>
      </div>
      <div class="period-selector">
        <button
          v-for="days in [7, 14, 30, 90]"
          :key="days"
          :class="['period-btn', { active: selectedDays === days }]"
          @click="selectedDays = days"
        >
          {{ days }}d
        </button>
      </div>
    </header>
    
    <div v-if="isLoading" class="loading-state">
      <div class="spinner"></div>
      <p>Loading statistics...</p>
    </div>
    
    <template v-else-if="stats">
      <!-- Summary Cards -->
      <div class="summary-cards">
        <div class="summary-card">
          <span class="card-value">{{ stats.totalEntries }}</span>
          <span class="card-label">Total Activities</span>
        </div>
        <div class="summary-card">
          <span class="card-value">{{ (stats.totalEntries / stats.days).toFixed(1) }}</span>
          <span class="card-label">Daily Average</span>
        </div>
        <div class="summary-card">
          <span class="card-value">{{ stats.activityStats?.length || 0 }}</span>
          <span class="card-label">Activity Types</span>
        </div>
      </div>
      
      <!-- Charts -->
      <div class="charts-grid">
        <div class="chart-card daily-chart">
          <h3>Daily Activity</h3>
          <div v-if="barChartData" class="chart-container">
            <Bar :data="barChartData" :options="barChartOptions" />
          </div>
          <div v-else class="empty-chart">
            <p>No data for this period</p>
          </div>
        </div>
        
        <div class="chart-card breakdown-chart">
          <h3>Activity Breakdown</h3>
          <div v-if="doughnutChartData" class="chart-container doughnut-container">
            <Doughnut :data="doughnutChartData" :options="doughnutChartOptions" />
          </div>
          <div v-else class="empty-chart">
            <p>No data for this period</p>
          </div>
        </div>
      </div>
      
      <!-- Activity Rankings -->
      <div v-if="stats.activityStats?.length" class="rankings-card">
        <h3>Most Completed Activities</h3>
        <div class="rankings-list">
          <div v-for="(activity, index) in stats.activityStats" :key="activity.activityId" class="ranking-item">
            <span class="rank">{{ index + 1 }}</span>
            <span class="activity-dot" :style="{ backgroundColor: activity.activityColor }"></span>
            <span class="activity-name">{{ activity.activityName }}</span>
            <span class="activity-count">{{ activity.count }}</span>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.stats-page {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
  flex-wrap: wrap;
}

.page-header h1 {
  font-size: 2rem;
  margin-bottom: 0.25rem;
}

.subtitle {
  color: var(--color-text-muted);
}

.period-selector {
  display: flex;
  gap: 0.25rem;
  background: var(--color-bg-card);
  padding: 0.25rem;
  border-radius: 8px;
  border: 1px solid var(--color-border);
}

.period-btn {
  padding: 0.5rem 1rem;
  background: transparent;
  border: none;
  border-radius: 6px;
  color: var(--color-text-muted);
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.period-btn:hover {
  color: var(--color-text);
}

.period-btn.active {
  background: var(--color-accent);
  color: var(--color-bg);
}

.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 4rem;
  gap: 1rem;
  color: var(--color-text-muted);
}

.spinner {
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

.summary-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 1rem;
}

.summary-card {
  background: var(--color-bg-card);
  border: 1px solid var(--color-border);
  border-radius: 12px;
  padding: 1.5rem;
  text-align: center;
}

.card-value {
  display: block;
  font-family: var(--font-display);
  font-size: 2.5rem;
  font-weight: 800;
  color: var(--color-accent);
  line-height: 1;
  margin-bottom: 0.5rem;
}

.card-label {
  color: var(--color-text-muted);
  font-size: 0.875rem;
}

.charts-grid {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 1rem;
}

@media (max-width: 900px) {
  .charts-grid {
    grid-template-columns: 1fr;
  }
}

.chart-card {
  background: var(--color-bg-card);
  border: 1px solid var(--color-border);
  border-radius: 12px;
  padding: 1.5rem;
}

.chart-card h3 {
  font-size: 1rem;
  font-weight: 600;
  margin-bottom: 1rem;
}

.chart-container {
  height: 300px;
}

.doughnut-container {
  height: 320px;
}

.empty-chart {
  height: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--color-text-muted);
}

.rankings-card {
  background: var(--color-bg-card);
  border: 1px solid var(--color-border);
  border-radius: 12px;
  padding: 1.5rem;
}

.rankings-card h3 {
  font-size: 1rem;
  font-weight: 600;
  margin-bottom: 1rem;
}

.rankings-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.ranking-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  background: var(--color-bg-elevated);
  border-radius: 8px;
}

.rank {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--color-border);
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--color-text-muted);
}

.ranking-item:first-child .rank {
  background: var(--color-accent);
  color: var(--color-bg);
}

.activity-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  flex-shrink: 0;
}

.activity-name {
  flex: 1;
  font-weight: 500;
}

.activity-count {
  font-family: var(--font-display);
  font-weight: 700;
  color: var(--color-text-muted);
}
</style>

