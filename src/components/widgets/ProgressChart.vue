<script setup lang="ts">
import { computed } from 'vue'
import VueApexCharts from 'vue3-apexcharts'
import { TrendingUp } from 'lucide-vue-next'

// In a real app, this would come from a store with historical data
// For now, using mock data for the last 7 days
const mockData = [45, 60, 30, 80, 90, 65, 85]

const series = computed(() => [
  {
    name: 'Выполнено (%)',
    data: mockData
  }
])

const chartOptions = computed(() => ({
  chart: {
    type: 'area',
    fontFamily: 'inherit',
    toolbar: { show: false },
    background: 'transparent',
    zoom: { enabled: false },
    animations: { enabled: true }
  },
  colors: ['#6366f1'], // indigo-500
  fill: {
    type: 'gradient',
    gradient: {
      shadeIntensity: 1,
      opacityFrom: 0.2,
      opacityTo: 0.05,
      stops: [0, 100]
    }
  },
  dataLabels: { enabled: false },
  stroke: {
    curve: 'smooth',
    width: 2
  },
  xaxis: {
    categories: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'],
    axisBorder: { show: false },
    axisTicks: { show: false },
    labels: {
      style: { colors: '#a1a1aa' } // zinc-400
    }
  },
  yaxis: {
    min: 0,
    max: 100,
    labels: {
      style: { colors: '#a1a1aa' },
      formatter: (val: number) => `${val}%`
    }
  },
  grid: {
    borderColor: 'rgba(39, 39, 42, 0.5)', // zinc-800/50
    strokeDashArray: 4,
    xaxis: { lines: { show: false } },
    yaxis: { lines: { show: true } }
  },
  theme: { mode: 'dark' },
  tooltip: {
    theme: 'dark',
    y: { formatter: (val: number) => `${val}%` }
  }
}))
</script>

<template>
  <div class="bg-zinc-900/50 rounded-2xl p-6 border border-white/10 h-full flex flex-col">
    <div class="flex items-center gap-2 mb-4">
      <TrendingUp class="w-5 h-5 text-indigo-500" />
      <h2 class="text-lg font-semibold text-white">Прогресс за неделю</h2>
    </div>
    
    <div class="flex-1 min-h-[220px] -ml-2 -mb-2">
      <VueApexCharts type="area" height="100%" :options="chartOptions" :series="series" />
    </div>
  </div>
</template>
