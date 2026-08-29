<script setup lang="ts">
import { computed } from 'vue'
import VueApexCharts from 'vue3-apexcharts'
import { PieChart } from 'lucide-vue-next'
import { useHabitsStore } from '@/stores/habits.store'

const habitsStore = useHabitsStore()

const completedCount = computed(() => habitsStore.habits.filter(h => h.completedToday).length)
const totalCount = computed(() => habitsStore.habits.length)
const remainingCount = computed(() => totalCount.value - completedCount.value)

const completionPercentage = computed(() => {
  if (totalCount.value === 0) return 0
  return Math.round((completedCount.value / totalCount.value) * 100)
})

const series = computed(() => {
  if (totalCount.value === 0) return []
  return [completedCount.value, remainingCount.value]
})

const chartOptions = computed(() => ({
  chart: {
    type: 'donut',
    fontFamily: 'inherit',
    background: 'transparent',
    animations: { enabled: true }
  },
  colors: ['#22c55e', '#3f3f46'], // green-500, zinc-700
  labels: ['Выполнено', 'Осталось'],
  dataLabels: { enabled: false },
  stroke: { show: false },
  legend: { show: false },
  plotOptions: {
    pie: {
      donut: {
        size: '75%',
        labels: {
          show: true,
          name: { show: false },
          value: {
            show: true,
            fontSize: '32px',
            fontFamily: 'inherit',
            fontWeight: 700,
            color: '#ffffff',
            formatter: () => `${completionPercentage.value}%`
          },
          total: {
            show: true,
            showAlways: true,
            label: 'Total',
            color: '#a1a1aa',
            formatter: () => `${completionPercentage.value}%`
          }
        }
      }
    }
  },
  theme: { mode: 'dark' },
  tooltip: {
    theme: 'dark',
    fillSeriesColor: false
  }
}))
</script>

<template>
  <div class="bg-zinc-900/50 rounded-2xl p-6 border border-white/10 h-full flex flex-col">
    <div class="flex items-center justify-between mb-4">
      <div class="flex items-center gap-2">
        <PieChart class="w-5 h-5 text-indigo-500" />
        <h2 class="text-lg font-semibold text-white">Выполнение сегодня</h2>
      </div>
    </div>
    
    <div v-if="totalCount === 0" class="flex-1 flex items-center justify-center text-center text-sm text-zinc-500 py-8">
      Добавьте привычки для отслеживания
    </div>
    
    <div v-else class="flex-1 flex flex-col items-center justify-center">
      <div class="w-full max-w-[220px]">
        <VueApexCharts type="donut" height="220" :options="chartOptions" :series="series" />
      </div>
      <p class="text-sm text-zinc-400 mt-4 text-center">
        <span class="font-medium text-white">{{ completedCount }}</span> из <span class="font-medium text-white">{{ totalCount }}</span> привычек
      </p>
    </div>
  </div>
</template>
