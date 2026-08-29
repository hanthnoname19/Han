<script setup lang="ts">
import { ref, computed } from 'vue'
import { Sparkles, Bot } from 'lucide-vue-next'
import { useUiStore } from '@/stores/ui.store'
import { useTasksStore } from '@/stores/tasks.store'
import { useHabitsStore } from '@/stores/habits.store'

const uiStore = useUiStore()
const tasksStore = useTasksStore()
const habitsStore = useHabitsStore()

const isLoading = ref(false)
const cooldownRemaining = ref(0) // in minutes
const fallbackTip = 'Попробуйте правило 2 минут: если задача занимает меньше двух минут, сделайте её прямо сейчас.'

const completedHabits = computed(() => habitsStore.habits.filter(h => h.completedToday).length)
const totalHabits = computed(() => habitsStore.habits.length)
const pendingTasks = computed(() => tasksStore.tasks.filter(t => t.status !== 'done').length)
const highPriorityTasks = computed(() => tasksStore.tasks.filter(t => t.status !== 'done' && t.priority === 'high').length)

const fetchRecommendations = async () => {
  if (cooldownRemaining.value > 0) return
  
  isLoading.value = true
  try {
    // Simulated API call for Gemini service
    await new Promise(resolve => setTimeout(resolve, 2000))
    uiStore.aiRecommendation = `Вы отлично справляетесь! Выполнено ${completedHabits.value} из ${totalHabits.value} привычек. У вас осталось ${pendingTasks.value} задач, из них ${highPriorityTasks.value} с высоким приоритетом. Рекомендую сфокусироваться на важной задаче прямо сейчас, а затем сделать небольшой перерыв.`
    
    // Set 30 min cooldown
    cooldownRemaining.value = 30
    const interval = setInterval(() => {
      cooldownRemaining.value--
      if (cooldownRemaining.value <= 0) clearInterval(interval)
    }, 60000)
    
  } catch (error) {
    uiStore.aiRecommendation = fallbackTip
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <div class="relative bg-zinc-900/50 rounded-2xl p-6 border border-white/10 overflow-hidden flex flex-col h-full group">
    <div class="absolute inset-0 bg-gradient-to-br from-indigo-500/10 to-purple-500/10 opacity-50 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>
    
    <div class="relative z-10 flex flex-col h-full">
      <div class="flex items-center gap-2 mb-4">
        <Sparkles class="w-5 h-5 text-indigo-400" />
        <h2 class="text-lg font-semibold text-white">AI Рекомендации</h2>
      </div>
      
      <div class="flex-1 flex flex-col justify-center mb-4">
        <div v-if="isLoading" class="flex flex-col items-center justify-center py-6">
          <div class="flex gap-1 mb-3">
            <div class="w-2.5 h-2.5 rounded-full bg-indigo-500 animate-bounce" style="animation-delay: 0s"></div>
            <div class="w-2.5 h-2.5 rounded-full bg-purple-500 animate-bounce" style="animation-delay: 0.2s"></div>
            <div class="w-2.5 h-2.5 rounded-full bg-indigo-400 animate-bounce" style="animation-delay: 0.4s"></div>
          </div>
          <p class="text-sm text-zinc-400">Анализируем вашу продуктивность...</p>
        </div>
        
        <div v-else-if="uiStore.aiRecommendation" class="bg-zinc-950/50 rounded-xl p-4 border border-indigo-500/20 text-sm text-zinc-300 leading-relaxed relative">
          <Bot class="absolute -top-3 -right-3 w-8 h-8 text-indigo-400 bg-zinc-900 rounded-full p-1 border border-indigo-500/20" />
          {{ uiStore.aiRecommendation }}
        </div>
        
        <div v-else class="text-center py-6 text-sm text-zinc-500">
          Нажмите кнопку ниже, чтобы получить персональные советы по продуктивности на сегодня.
        </div>
      </div>
      
      <div class="mt-auto">
        <button 
          @click="fetchRecommendations" 
          :disabled="isLoading || cooldownRemaining > 0"
          class="w-full py-2.5 bg-indigo-500 hover:bg-indigo-600 disabled:bg-zinc-800 disabled:text-zinc-500 text-white rounded-xl text-sm font-medium transition-colors flex items-center justify-center gap-2"
        >
          <Sparkles class="w-4 h-4" />
          <span v-if="cooldownRemaining > 0">Обновить можно через {{ cooldownRemaining }} мин</span>
          <span v-else>Получить рекомендации</span>
        </button>
      </div>
    </div>
  </div>
</template>
