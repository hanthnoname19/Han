<script setup lang="ts">
import { onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth.store'
import { useHabitsStore } from '@/stores/habits.store'
import { useTasksStore } from '@/stores/tasks.store'
import { seedQuotes } from '@/services/quotes.service'
import AppLayout from '@/components/layout/AppLayout.vue'
import ClockWidget from '@/components/widgets/ClockWidget.vue'
import QuoteWidget from '@/components/widgets/QuoteWidget.vue'
import HabitTracker from '@/components/widgets/HabitTracker.vue'
import TaskList from '@/components/widgets/TaskList.vue'
import AiRecommendations from '@/components/widgets/AiRecommendations.vue'
import ProgressChart from '@/components/widgets/ProgressChart.vue'
import HabitPieChart from '@/components/widgets/HabitPieChart.vue'

const authStore = useAuthStore()
const habitsStore = useHabitsStore()
const tasksStore = useTasksStore()

onMounted(async () => {
  if (authStore.user) {
    habitsStore.loadHabits(authStore.user.uid)
    tasksStore.loadTasks(authStore.user.uid)
  }

  // Seed quotes collection if empty (runs once)
  try {
    await seedQuotes()
  } catch (e) {
    // Silently ignore if quotes already exist or user lacks permissions
  }
})
</script>

<template>
  <AppLayout>
    <div class="space-y-6">
      <!-- Row 1: Clock + Quote -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ClockWidget />
        <QuoteWidget />
      </div>

      <!-- Row 2: Habits + Tasks -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <HabitTracker />
        <TaskList />
      </div>

      <!-- Row 3: Charts + AI -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <ProgressChart />
        <HabitPieChart />
        <AiRecommendations />
      </div>
    </div>
  </AppLayout>
</template>
