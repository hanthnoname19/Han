<script setup lang="ts">
import { computed } from 'vue'
import { useCurrentTime } from '@/composables/useCurrentTime'

const { currentTime } = useCurrentTime()

const greeting = computed(() => {
  if (!currentTime.value) return 'Доброе время суток'
  const hour = currentTime.value.getHours()
  if (hour < 6) return 'Доброй ночи'
  if (hour < 12) return 'Доброе утро'
  if (hour < 18) return 'Добрый день'
  return 'Добрый вечер'
})

const timeString = computed(() => {
  if (!currentTime.value) return '--:--'
  return currentTime.value.toLocaleTimeString('ru-RU', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  })
})

const secondsString = computed(() => {
  if (!currentTime.value) return '--'
  return currentTime.value.toLocaleTimeString('ru-RU', {
    second: '2-digit'
  })
})

const dateString = computed(() => {
  if (!currentTime.value) return ''
  return currentTime.value.toLocaleDateString('ru-RU', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })
})
</script>

<template>
  <div class="relative bg-zinc-900/50 rounded-2xl p-6 border border-white/10 overflow-hidden group min-h-[160px] flex flex-col justify-center">
    <div class="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-purple-500/5 pointer-events-none"></div>
    <div class="relative z-10">
      <div class="text-zinc-400 font-medium mb-1 flex items-center gap-2">
        <span>{{ greeting }}</span>
        <span class="inline-block animate-wave origin-bottom-right">👋</span>
      </div>
      <div class="flex items-baseline gap-1 mb-1">
        <span class="text-5xl sm:text-6xl font-bold tracking-tight tabular-nums text-white">
          {{ timeString }}
        </span>
        <span class="text-2xl text-zinc-400 font-medium tabular-nums">
          :{{ secondsString }}
        </span>
      </div>
      <div class="text-zinc-400 capitalize text-sm">
        {{ dateString }}
      </div>
    </div>
  </div>
</template>

<style scoped>
@keyframes wave {
  0%, 100% { transform: rotate(0deg); }
  25% { transform: rotate(-20deg); }
  75% { transform: rotate(20deg); }
}
.animate-wave {
  animation: wave 2s infinite;
}
</style>
